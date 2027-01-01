<?php

declare(strict_types=1);

namespace Modules\Communications\Services\Email;

use Illuminate\Support\Str;
use Modules\Communications\Models\EmailGateway;
use Modules\Communications\Models\EmailInboxMessage;

final class EmailWebhookService
{
    public function webhookUrl(EmailGateway $gateway): string
    {
        return route('webhooks.email.receive', [
            'emailGateway' => $gateway->getKey(),
            'token' => $this->token($gateway),
        ]);
    }

    public function hasValidToken(EmailGateway $gateway, string $token): bool
    {
        return hash_equals($this->token($gateway), $token);
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    public function receive(EmailGateway $gateway, array $payload): bool
    {
        if (! $gateway->is_enabled) {
            return false;
        }

        $from = $this->firstString($payload, ['from', 'From', 'sender', 'Sender']);
        $senderEmail = $from === null ? null : $this->extractEmail($from);
        $body = $this->firstString($payload, [
            'text', 'TextBody', 'text_body', 'plain', 'body', 'Body',
        ]);

        if ($body === null) {
            $html = $this->firstString($payload, ['html', 'HtmlBody', 'html_body']);
            $body = $html === null ? null : html_entity_decode(strip_tags($html), ENT_QUOTES | ENT_HTML5);
        }

        if ($senderEmail === null || $body === null || mb_strlen($body) > 500000) {
            return false;
        }

        $providerMessageId = $this->firstString($payload, [
            'message_id', 'MessageID', 'MessageId', 'messageId', 'id', 'ID',
        ]) ?? $this->messageIdFromHeaders($payload['headers'] ?? null);
        $messageId = $providerMessageId === null
            ? Str::uuid()->toString()
            : hash('sha256', 'email:'.$gateway->getKey().':'.$providerMessageId);
        $storedProviderMessageId = $providerMessageId === null ? null : mb_substr($providerMessageId, 0, 255);
        $subject = $this->firstString($payload, ['subject', 'Subject']) ?? '';
        $subject = mb_substr(preg_replace('/[\r\n]+/u', ' ', $subject) ?? '', 0, 255);
        $senderName = $this->extractName($from ?? '');

        EmailInboxMessage::query()->createOrFirst(
            ['message_id' => $messageId],
            [
                'email_gateway_id' => $gateway->getKey(),
                'provider_message_id' => $storedProviderMessageId,
                'contact_email' => mb_strtolower($senderEmail),
                'sender_email' => $senderEmail,
                'recipient_email' => $gateway->from_address,
                'sender_name' => $senderName,
                'subject' => $subject,
                'body' => $body,
                'direction' => 'inbound',
                'message_at' => now(),
            ],
        );

        return true;
    }

    private function token(EmailGateway $gateway): string
    {
        return hash_hmac('sha256', 'communications:email:'.$gateway->getKey(), (string) config('app.key'));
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

    private function extractEmail(string $value): ?string
    {
        if (preg_match('/<([^<>]+)>/', $value, $matches) === 1) {
            $value = mb_trim($matches[1]);
        }

        return filter_var($value, FILTER_VALIDATE_EMAIL) === false ? null : $value;
    }

    private function extractName(string $value): ?string
    {
        if (preg_match('/^\s*([^<>]+?)\s*<[^<>]+>/', $value, $matches) !== 1) {
            return null;
        }

        $name = mb_trim($matches[1], " \t\n\r\0\x0B\"");

        return $name === '' ? null : mb_substr($name, 0, 255);
    }

    private function messageIdFromHeaders(mixed $headers): ?string
    {
        if (is_string($headers) && preg_match('/^Message-ID:\s*<?([^>\r\n]+)>?/mi', $headers, $matches) === 1) {
            return mb_trim($matches[1]);
        }

        if (is_array($headers)) {
            foreach ($headers as $header) {
                if (is_array($header)
                    && strcasecmp((string) ($header['Name'] ?? ''), 'Message-ID') === 0
                    && is_string($header['Value'] ?? null)) {
                    return mb_trim($header['Value']);
                }
            }
        }

        return null;
    }
}
