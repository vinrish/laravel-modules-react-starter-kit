<?php

declare(strict_types=1);

namespace Modules\Communications\Http\Controllers\Email;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Communications\Contracts\EmailSender;
use Modules\Communications\Http\Requests\Email\ReplyToEmailConversationRequest;
use Modules\Communications\Mail\EmailTemplateMailable;
use Modules\Communications\Models\EmailGateway;
use Modules\Communications\Models\EmailInboxMessage;
use Modules\Communications\Services\Email\EmailWebhookService;
use Throwable;

final readonly class EmailInboxController
{
    public function index(Request $request, EmailWebhookService $webhookService): Response
    {
        $messages = EmailInboxMessage::query()
            ->with('emailGateway')
            ->latest('message_at')
            ->latest('id')
            ->limit(500)
            ->get();
        $conversations = [];

        foreach ($messages as $message) {
            $key = (string) ($message->email_gateway_id ?? 0).'|'.mb_strtolower($message->contact_email);

            if (isset($conversations[$key])) {
                continue;
            }

            $timestamp = $message->message_at ?? $message->created_at;
            $gateway = $message->emailGateway;
            $conversations[$key] = [
                'key' => $key,
                'gatewayId' => $message->email_gateway_id === null ? null : (int) $message->email_gateway_id,
                'gatewayName' => $gateway?->name ?? 'Unavailable gateway',
                'canReply' => $gateway?->is_enabled ?? false,
                'contactEmail' => $message->contact_email,
                'contactName' => $message->direction === 'inbound' ? $message->sender_name : null,
                'subject' => $message->subject,
                'preview' => Str::limit($message->body, 100),
                'lastMessageAt' => $timestamp?->toIso8601String(),
                'url' => route('admin.communications.email-inbox.index', [
                    'gateway_id' => $message->email_gateway_id,
                    'contact_email' => $message->contact_email,
                ]),
            ];
        }

        $conversations = array_values($conversations);
        $selectedConversation = null;
        $requestedGatewayId = filter_var($request->query('gateway_id'), FILTER_VALIDATE_INT);
        $requestedContactEmail = $request->query('contact_email');

        if (is_string($requestedContactEmail) && $requestedGatewayId !== false) {
            foreach ($conversations as $conversation) {
                if ($conversation['gatewayId'] === $requestedGatewayId
                    && mb_strtolower($conversation['contactEmail']) === mb_strtolower($requestedContactEmail)) {
                    $selectedConversation = $conversation;
                    break;
                }
            }
        }

        $selectedConversation ??= $conversations[0] ?? null;
        $threadMessages = [];

        if ($selectedConversation !== null && $selectedConversation['gatewayId'] !== null) {
            $threadMessages = EmailInboxMessage::query()
                ->where('email_gateway_id', $selectedConversation['gatewayId'])
                ->where('contact_email', $selectedConversation['contactEmail'])
                ->latest('message_at')
                ->latest('id')
                ->limit(200)
                ->get()
                ->reverse()
                ->values()
                ->map(static fn (EmailInboxMessage $message): array => [
                    'id' => (string) $message->getKey(),
                    'direction' => $message->direction,
                    'subject' => $message->subject,
                    'text' => $message->body,
                    'messageAt' => ($message->message_at ?? $message->created_at)?->toIso8601String(),
                ])
                ->all();
        }

        return Inertia::render('Communications/EmailInbox/Index', [
            'conversations' => $conversations,
            'selectedConversation' => $selectedConversation,
            'messages' => $threadMessages,
            'gateways' => EmailGateway::query()
                ->orderBy('name')
                ->get()
                ->map(fn (EmailGateway $gateway): array => [
                    'id' => $gateway->getKey(),
                    'name' => $gateway->name,
                    'enabled' => $gateway->is_enabled,
                    'fromAddress' => $gateway->from_address,
                    'webhookUrl' => $webhookService->webhookUrl($gateway),
                ])
                ->all(),
        ]);
    }

    public function reply(ReplyToEmailConversationRequest $request, EmailSender $emailSender): RedirectResponse
    {
        $data = $request->validated();
        $gateway = EmailGateway::query()->find($data['gateway_id']);

        if ($gateway === null || ! $gateway->is_enabled) {
            return back()->withErrors(['message' => 'Select an enabled email gateway to reply.']);
        }

        $thread = EmailInboxMessage::query()
            ->where('email_gateway_id', $gateway->getKey())
            ->where('contact_email', mb_strtolower($data['contact_email']))
            ->latest('message_at')
            ->first();

        if ($thread === null) {
            return back()->withErrors(['message' => 'This email conversation no longer exists.']);
        }

        $subject = Str::startsWith(mb_strtolower($thread->subject), 're:')
            ? $thread->subject
            : 'Re: '.$thread->subject;

        try {
            $emailSender->sendEmail(
                $data['contact_email'],
                new EmailTemplateMailable($subject, nl2br(e($data['message']))),
                $gateway->name,
            );
        } catch (Throwable) {
            return back()->withErrors(['message' => 'The email could not be sent. Check the gateway configuration and try again.']);
        }

        return back()->with('success', 'Email reply sent successfully.');
    }
}
