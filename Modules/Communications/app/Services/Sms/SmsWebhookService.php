<?php

declare(strict_types=1);

namespace Modules\Communications\Services\Sms;

use Illuminate\Support\Str;
use Modules\Communications\Models\SmsGateway;
use Modules\Communications\Models\SmsInboxMessage;

final class SmsWebhookService
{
    public function webhookUrl(SmsGateway $gateway): string
    {
        return route('webhooks.sms.receive', [
            'smsGateway' => $gateway->getKey(),
            'token' => $this->token($gateway),
        ]);
    }

    public function hasValidToken(SmsGateway $gateway, string $token): bool
    {
        return hash_equals($this->token($gateway), $token);
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    public function receive(SmsGateway $gateway, array $payload): bool
    {
        if (! $gateway->is_enabled) {
            return false;
        }

        $sender = $this->firstString($payload, ['From', 'msisdn', 'from', 'sender', 'phone']);
        $recipient = $this->firstString($payload, ['To', 'to', 'recipient', 'destination'])
            ?? $gateway->credentials['from']
            ?? $gateway->credentials['sender_id']
            ?? '';
        $body = $this->firstString($payload, ['Body', 'text', 'message', 'body']);

        if ($sender === null || mb_trim($recipient) === '' || $body === null || mb_strlen($body) > 4096) {
            return false;
        }

        $providerMessageId = $this->firstString($payload, [
            'MessageSid', 'SmsMessageSid', 'messageId', 'message_id', 'id',
        ]);
        $storedProviderMessageId = $providerMessageId === null ? null : mb_substr($providerMessageId, 0, 255);
        $messageId = $providerMessageId === null
            ? Str::uuid()->toString()
            : hash('sha256', 'sms:'.$gateway->getKey().':'.$providerMessageId);

        SmsInboxMessage::query()->createOrFirst(
            ['message_id' => $messageId],
            [
                'sms_gateway_id' => $gateway->getKey(),
                'provider_message_id' => $storedProviderMessageId,
                'contact_number' => $sender,
                'sender_number' => $sender,
                'recipient_number' => $recipient,
                'body' => $body,
                'direction' => 'inbound',
                'message_at' => now(),
            ],
        );

        return true;
    }

    private function token(SmsGateway $gateway): string
    {
        return hash_hmac('sha256', 'communications:sms:'.$gateway->getKey(), (string) config('app.key'));
    }

    /**
     * @param  array<string, mixed>  $payload
     * @param  list<string>  $keys
     */
    private function firstString(array $payload, array $keys): ?string
    {
        foreach ($keys as $key) {
            $value = $payload[$key] ?? null;

            if (is_string($value) && mb_trim($value) !== '') {
                return mb_trim($value);
            }
        }

        return null;
    }
}
