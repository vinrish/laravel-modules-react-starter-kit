<?php

declare(strict_types=1);

namespace Modules\Communications\Http\Controllers\Sms;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Communications\Contracts\SmsSender;
use Modules\Communications\Http\Requests\Sms\ReplyToSmsConversationRequest;
use Modules\Communications\Models\SmsGateway;
use Modules\Communications\Models\SmsInboxMessage;
use Modules\Communications\Services\Sms\SmsWebhookService;
use Throwable;

final readonly class SmsInboxController
{
    public function index(Request $request, SmsWebhookService $webhookService): Response
    {
        $messages = SmsInboxMessage::query()
            ->with('smsGateway')
            ->latest('message_at')
            ->latest('id')
            ->limit(500)
            ->get();
        $conversations = [];

        foreach ($messages as $message) {
            $key = (string) ($message->sms_gateway_id ?? 0).'|'.$message->contact_number;

            if (isset($conversations[$key])) {
                continue;
            }

            $timestamp = $message->message_at ?? $message->created_at;
            $gateway = $message->smsGateway;
            $conversations[$key] = [
                'key' => $key,
                'gatewayId' => $message->sms_gateway_id === null ? null : (int) $message->sms_gateway_id,
                'gatewayName' => $gateway?->name ?? 'Unavailable gateway',
                'canReply' => $gateway?->is_enabled ?? false,
                'contactNumber' => $message->contact_number,
                'preview' => Str::limit($message->body, 100),
                'lastMessageAt' => $timestamp?->toIso8601String(),
                'url' => route('admin.communications.sms-inbox.index', [
                    'gateway_id' => $message->sms_gateway_id,
                    'contact_number' => $message->contact_number,
                ]),
            ];
        }

        $conversations = array_values($conversations);
        $selectedConversation = null;
        $requestedGatewayId = filter_var($request->query('gateway_id'), FILTER_VALIDATE_INT);
        $requestedContactNumber = $request->query('contact_number');

        if (is_string($requestedContactNumber) && $requestedGatewayId !== false) {
            foreach ($conversations as $conversation) {
                if ($conversation['gatewayId'] === $requestedGatewayId
                    && $conversation['contactNumber'] === $requestedContactNumber) {
                    $selectedConversation = $conversation;
                    break;
                }
            }
        }

        $selectedConversation ??= $conversations[0] ?? null;
        $threadMessages = [];

        if ($selectedConversation !== null && $selectedConversation['gatewayId'] !== null) {
            $threadMessages = SmsInboxMessage::query()
                ->where('sms_gateway_id', $selectedConversation['gatewayId'])
                ->where('contact_number', $selectedConversation['contactNumber'])
                ->latest('message_at')
                ->latest('id')
                ->limit(200)
                ->get()
                ->reverse()
                ->values()
                ->map(static fn (SmsInboxMessage $message): array => [
                    'id' => (string) $message->getKey(),
                    'direction' => $message->direction,
                    'text' => $message->body,
                    'messageAt' => ($message->message_at ?? $message->created_at)?->toIso8601String(),
                ])
                ->all();
        }

        return Inertia::render('Communications/SmsInbox/Index', [
            'conversations' => $conversations,
            'selectedConversation' => $selectedConversation,
            'messages' => $threadMessages,
            'gateways' => SmsGateway::query()
                ->orderBy('name')
                ->get()
                ->map(fn (SmsGateway $gateway): array => [
                    'id' => $gateway->getKey(),
                    'name' => $gateway->name,
                    'provider' => $gateway->provider->label(),
                    'enabled' => $gateway->is_enabled,
                    'webhookUrl' => $webhookService->webhookUrl($gateway),
                ])
                ->all(),
        ]);
    }

    public function reply(ReplyToSmsConversationRequest $request, SmsSender $smsSender): RedirectResponse
    {
        $data = $request->validated();
        $gateway = SmsGateway::query()->find($data['gateway_id']);

        if ($gateway === null || ! $gateway->is_enabled) {
            return back()->withErrors(['message' => 'Select an enabled SMS gateway to reply.']);
        }

        $hasConversation = SmsInboxMessage::query()
            ->where('sms_gateway_id', $gateway->getKey())
            ->where('contact_number', $data['contact_number'])
            ->exists();

        if (! $hasConversation) {
            return back()->withErrors(['message' => 'This SMS conversation no longer exists.']);
        }

        try {
            $smsSender->sendSms($data['contact_number'], $data['message'], $gateway->name);
        } catch (Throwable) {
            return back()->withErrors(['message' => 'The SMS could not be sent. Check the gateway configuration and try again.']);
        }

        return back()->with('success', 'SMS reply sent successfully.');
    }
}
