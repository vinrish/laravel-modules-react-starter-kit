<?php

declare(strict_types=1);

namespace Modules\Communications\Services\WhatsApp;

use Carbon\CarbonImmutable;
use Modules\Communications\Events\WhatsAppMessageReceived;
use Modules\Communications\Models\WhatsAppGateway;
use Modules\Communications\Models\WhatsAppIncomingMessage;

final class WhatsAppWebhookService
{
    public function verifySubscription(string $mode, string $verifyToken): bool
    {
        if ($mode !== 'subscribe') {
            return false;
        }

        foreach (WhatsAppGateway::query()
            ->where('is_enabled', true)
            ->whereNotNull('webhook_verify_token')
            ->get(['webhook_verify_token']) as $gateway) {
            if (filled($gateway->webhook_verify_token) && hash_equals($gateway->webhook_verify_token, $verifyToken)) {
                return true;
            }
        }

        return false;
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    public function receive(string $rawPayload, string $signature, array $payload): bool
    {
        $verifiedChanges = 0;

        foreach ($payload['entry'] as $entry) {
            if (! is_array($entry) || ! is_array($entry['changes'] ?? null)) {
                continue;
            }

            foreach ($entry['changes'] as $change) {
                if (! is_array($change) || ! is_array($change['value'] ?? null)) {
                    continue;
                }

                $value = $change['value'];
                $phoneNumberId = data_get($value, 'metadata.phone_number_id');

                if (! is_string($phoneNumberId)) {
                    continue;
                }

                $gateway = WhatsAppGateway::query()
                    ->where('phone_number_id', $phoneNumberId)
                    ->where('is_enabled', true)
                    ->first();

                if ($gateway === null || ! filled($gateway->app_secret) || ! $this->signatureIsValid($rawPayload, $signature, $gateway->app_secret)) {
                    continue;
                }

                $verifiedChanges++;
                $this->persistIncomingMessages($gateway, $value);
            }
        }

        return $verifiedChanges > 0;
    }

    private function signatureIsValid(string $rawPayload, string $signature, string $appSecret): bool
    {
        if (! str_starts_with($signature, 'sha256=')) {
            return false;
        }

        $providedSignature = mb_substr($signature, 7);

        if (preg_match('/\A[a-f0-9]{64}\z/', $providedSignature) !== 1) {
            return false;
        }

        return hash_equals(hash_hmac('sha256', $rawPayload, $appSecret), $providedSignature);
    }

    /**
     * @param  array<string, mixed>  $value
     */
    private function persistIncomingMessages(WhatsAppGateway $gateway, array $value): void
    {
        foreach ($value['messages'] ?? [] as $message) {
            if (! is_array($message)) {
                continue;
            }

            $messageId = $message['id'] ?? null;
            $senderId = $message['from'] ?? $message['from_user_id'] ?? $message['from_parent_user_id'] ?? null;
            $senderUserId = $message['from_user_id'] ?? $message['from_parent_user_id'] ?? null;
            $type = $message['type'] ?? null;

            if (! is_string($messageId) || $messageId === '' || ! is_string($senderId) || $senderId === '' || ! is_string($type) || $type === '') {
                continue;
            }

            if (mb_strlen($messageId) > 255 || mb_strlen($senderId) > 191 || mb_strlen($type) > 64) {
                continue;
            }

            $contact = collect($value['contacts'] ?? [])->first(static function (mixed $contact) use ($senderId): bool {
                if (! is_array($contact)) {
                    return false;
                }

                return in_array($senderId, [
                    $contact['wa_id'] ?? null,
                    $contact['user_id'] ?? null,
                    $contact['parent_user_id'] ?? null,
                ], true);
            });
            $senderName = data_get($contact, 'profile.name') ?? data_get($contact, 'profile.username');
            $senderUserId ??= data_get($contact, 'user_id') ?? data_get($contact, 'parent_user_id');
            $messageContent = $message[$type] ?? null;
            $mediaId = is_array($messageContent) && is_string($messageContent['id'] ?? null)
                ? $messageContent['id']
                : null;
            $text = data_get($message, 'text.body');
            $timestamp = filter_var($message['timestamp'] ?? null, FILTER_VALIDATE_INT);

            $incomingMessage = WhatsAppIncomingMessage::query()->createOrFirst(
                ['message_id' => $messageId],
                [
                    'whatsapp_gateway_id' => $gateway->getKey(),
                    'sender_id' => $senderId,
                    'sender_user_id' => is_string($senderUserId) && mb_strlen($senderUserId) <= 191 ? $senderUserId : null,
                    'sender_name' => is_string($senderName) ? mb_substr($senderName, 0, 255) : null,
                    'type' => $type,
                    'text' => is_string($text) ? $text : null,
                    'media_id' => $mediaId !== null && mb_strlen($mediaId) <= 255 ? $mediaId : null,
                    'payload' => $message,
                    'message_at' => is_int($timestamp) && $timestamp > 0
                        ? CarbonImmutable::createFromTimestampUTC($timestamp)
                        : null,
                ],
            );

            if ($incomingMessage->wasRecentlyCreated) {
                event(new WhatsAppMessageReceived($incomingMessage));
            }
        }
    }
}
