<?php

declare(strict_types=1);

namespace Modules\Communications\Http\Controllers\WhatsApp;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Communications\Contracts\WhatsAppSender;
use Modules\Communications\Exceptions\WhatsAppGatewayNotConfiguredException;
use Modules\Communications\Exceptions\WhatsAppGatewayRejectedException;
use Modules\Communications\Http\Requests\WhatsApp\ReplyToWhatsAppConversationRequest;
use Modules\Communications\Models\WhatsAppGateway;
use Modules\Communications\Models\WhatsAppIncomingMessage;
use Modules\Communications\Models\WhatsAppOutgoingMessage;

final readonly class WhatsAppInboxController
{
    public function __construct(private WhatsAppSender $whatsAppSender) {}

    public function index(Request $request): Response
    {
        $conversations = array_map(
            fn (array $conversation): array => $this->withConversationControls($conversation),
            $this->conversationSummaries(),
        );

        $selectedConversation = $this->selectConversation($conversations, $request);

        return Inertia::render('Communications/WhatsAppInbox/Index', [
            'conversations' => $conversations,
            'selectedConversation' => $selectedConversation,
            'messages' => $selectedConversation === null ? [] : $this->messages($selectedConversation),
        ]);
    }

    public function reply(ReplyToWhatsAppConversationRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $gateway = WhatsAppGateway::query()
            ->whereKey($data['gateway_id'])
            ->where('is_enabled', true)
            ->first();

        if ($gateway === null) {
            throw ValidationException::withMessages([
                'gateway_id' => 'The WhatsApp gateway for this conversation is not enabled.',
            ]);
        }

        $hasConversation = WhatsAppIncomingMessage::query()
            ->where('whatsapp_gateway_id', $gateway->getKey())
            ->where('sender_id', $data['recipient_id'])
            ->exists();

        if (! $hasConversation) {
            throw ValidationException::withMessages([
                'recipient_id' => 'This WhatsApp conversation is no longer available.',
            ]);
        }

        try {
            $result = $this->whatsAppSender->sendText($data['recipient_id'], $data['message'], $gateway->name);
        } catch (WhatsAppGatewayNotConfiguredException|WhatsAppGatewayRejectedException $exception) {
            return back()->withErrors(['message' => $exception->getMessage()]);
        }

        WhatsAppOutgoingMessage::query()->create([
            'whatsapp_gateway_id' => $gateway->getKey(),
            'message_id' => $result->messageIds[0],
            'recipient_id' => $data['recipient_id'],
            'text' => $data['message'],
            'message_at' => now(),
        ]);

        return back()->with('success', 'WhatsApp reply sent successfully.');
    }

    /**
     * @return list<array{key: string, gatewayId: int|null, gatewayName: string, canReply: bool, senderId: string, senderName: string|null, preview: string, lastMessageAt: string|null}>
     */
    private function conversationSummaries(): array
    {
        $incomingGroups = WhatsAppIncomingMessage::query()
            ->select(['whatsapp_gateway_id', 'sender_id'])
            ->selectRaw('MAX(id) as latest_id')
            ->groupBy('whatsapp_gateway_id', 'sender_id')
            ->orderByDesc('latest_id')
            ->limit(100)
            ->get();
        $incomingMessages = WhatsAppIncomingMessage::query()
            ->with('whatsAppGateway')
            ->whereIn('id', $incomingGroups->pluck('latest_id'))
            ->get()
            ->keyBy('id');
        $outgoingGroups = WhatsAppOutgoingMessage::query()
            ->select(['whatsapp_gateway_id', 'recipient_id'])
            ->selectRaw('MAX(id) as latest_id')
            ->groupBy('whatsapp_gateway_id', 'recipient_id')
            ->orderByDesc('latest_id')
            ->limit(100)
            ->get();
        $outgoingMessages = WhatsAppOutgoingMessage::query()
            ->with('whatsAppGateway')
            ->whereIn('id', $outgoingGroups->pluck('latest_id'))
            ->get()
            ->keyBy('id');
        $conversations = [];

        foreach ($incomingGroups as $group) {
            $message = $incomingMessages->get((int) $group->latest_id);

            if ($message === null) {
                continue;
            }

            $timestamp = $message->message_at ?? $message->created_at;
            $gateway = $message->whatsAppGateway;
            $key = $this->conversationKey($message->whatsapp_gateway_id, $message->sender_id);
            $conversations[$key] = [
                'key' => $key,
                'gatewayId' => $message->whatsapp_gateway_id === null ? null : (int) $message->whatsapp_gateway_id,
                'gatewayName' => $gateway?->name ?? 'Unavailable gateway',
                'canReply' => $gateway?->is_enabled ?? false,
                'senderId' => $message->sender_id,
                'senderName' => $message->sender_name,
                'preview' => $message->text ?? ucfirst($message->type).' message',
                'lastMessageAt' => $timestamp?->toIso8601String(),
                '_sortAt' => $timestamp?->getTimestamp() ?? 0,
            ];
        }

        foreach ($outgoingGroups as $group) {
            $message = $outgoingMessages->get((int) $group->latest_id);

            if ($message === null) {
                continue;
            }

            $timestamp = $message->message_at ?? $message->created_at;
            $gateway = $message->whatsAppGateway;
            $key = $this->conversationKey($message->whatsapp_gateway_id, $message->recipient_id);
            $summary = $conversations[$key] ?? [
                'key' => $key,
                'gatewayId' => $message->whatsapp_gateway_id === null ? null : (int) $message->whatsapp_gateway_id,
                'gatewayName' => $gateway?->name ?? 'Unavailable gateway',
                'canReply' => $gateway?->is_enabled ?? false,
                'senderId' => $message->recipient_id,
                'senderName' => null,
                'preview' => $message->text,
                'lastMessageAt' => $timestamp?->toIso8601String(),
                '_sortAt' => $timestamp?->getTimestamp() ?? 0,
            ];

            if (($timestamp?->getTimestamp() ?? 0) >= $summary['_sortAt']) {
                $summary['preview'] = $message->text;
                $summary['lastMessageAt'] = $timestamp?->toIso8601String();
                $summary['_sortAt'] = $timestamp?->getTimestamp() ?? 0;
            }

            $conversations[$key] = $summary;
        }

        $conversations = array_values($conversations);
        usort($conversations, static fn (array $first, array $second): int => $second['_sortAt'] <=> $first['_sortAt']);
        $conversations = array_slice($conversations, 0, 100);

        return array_map(static function (array $conversation): array {
            unset($conversation['_sortAt']);

            return $conversation;
        }, $conversations);
    }

    /**
     * @param  list<array{key: string, gatewayId: int|null, gatewayName: string, canReply: bool, senderId: string, senderName: string|null, preview: string, lastMessageAt: string|null, url: string}>  $conversations
     * @return array{key: string, gatewayId: int|null, gatewayName: string, canReply: bool, senderId: string, senderName: string|null, preview: string, lastMessageAt: string|null, url: string}|null
     */
    private function selectConversation(array $conversations, Request $request): ?array
    {
        $requestedSenderId = $request->query('sender_id');
        $requestedGatewayId = $request->query('gateway_id');
        $gatewayId = $requestedGatewayId === null
            ? null
            : filter_var($requestedGatewayId, FILTER_VALIDATE_INT);

        if (is_string($requestedSenderId) && $requestedSenderId !== '') {
            foreach ($conversations as $conversation) {
                if ($conversation['senderId'] === $requestedSenderId && $conversation['gatewayId'] === $gatewayId) {
                    return $conversation;
                }
            }
        }

        return $conversations[0] ?? null;
    }

    /**
     * @param  array{key: string, gatewayId: int|null, gatewayName: string, canReply: bool, senderId: string, senderName: string|null, preview: string, lastMessageAt: string|null}  $conversation
     * @return array{key: string, gatewayId: int|null, gatewayName: string, canReply: bool, senderId: string, senderName: string|null, preview: string, lastMessageAt: string|null, url: string}
     */
    private function withConversationControls(array $conversation): array
    {
        $parameters = ['sender_id' => $conversation['senderId']];

        if ($conversation['gatewayId'] !== null) {
            $parameters['gateway_id'] = $conversation['gatewayId'];
        }

        return [
            ...$conversation,
            'url' => route('admin.communications.whatsapp-inbox.index', $parameters),
        ];
    }

    private function conversationKey(?int $gatewayId, string $senderId): string
    {
        return ($gatewayId === null ? 'none' : (string) $gatewayId).'|'.$senderId;
    }

    /**
     * @param  array{key: string, gatewayId: int|null, gatewayName: string, canReply: bool, senderId: string, senderName: string|null, preview: string, lastMessageAt: string|null, url: string}  $conversation
     * @return list<array{id: string, direction: 'inbound'|'outbound', type: string, text: string|null, mediaId: string|null, messageAt: string|null}>
     */
    private function messages(array $conversation): array
    {
        $incomingMessages = WhatsAppIncomingMessage::query()
            ->where('whatsapp_gateway_id', $conversation['gatewayId'])
            ->where('sender_id', $conversation['senderId'])
            ->orderByDesc('id')
            ->limit(100)
            ->get()
            ->map(function (WhatsAppIncomingMessage $message): array {
                $timestamp = $message->message_at ?? $message->created_at;

                return [
                    'id' => 'inbound-'.$message->getKey(),
                    'direction' => 'inbound',
                    'type' => $message->type,
                    'text' => $message->text,
                    'mediaId' => $message->media_id,
                    'messageAt' => $timestamp?->toIso8601String(),
                    'sortAt' => $timestamp?->getTimestamp() ?? 0,
                ];
            });
        $outgoingMessages = WhatsAppOutgoingMessage::query()
            ->where('whatsapp_gateway_id', $conversation['gatewayId'])
            ->where('recipient_id', $conversation['senderId'])
            ->orderByDesc('id')
            ->limit(100)
            ->get()
            ->map(function (WhatsAppOutgoingMessage $message): array {
                $timestamp = $message->message_at ?? $message->created_at;

                return [
                    'id' => 'outbound-'.$message->getKey(),
                    'direction' => 'outbound',
                    'type' => 'text',
                    'text' => $message->text,
                    'mediaId' => null,
                    'messageAt' => $timestamp?->toIso8601String(),
                    'sortAt' => $timestamp?->getTimestamp() ?? 0,
                ];
            });

        return $incomingMessages
            ->concat($outgoingMessages)
            ->sort(static fn (array $first, array $second): int => ($first['sortAt'] <=> $second['sortAt']) ?: strcmp($first['id'], $second['id']))
            ->values()
            ->map(static function (array $message): array {
                unset($message['sortAt']);

                return $message;
            })
            ->all();
    }
}
