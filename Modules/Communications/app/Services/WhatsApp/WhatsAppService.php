<?php

declare(strict_types=1);

namespace Modules\Communications\Services\WhatsApp;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;
use InvalidArgumentException;
use Modules\Communications\Contracts\WhatsAppSender;
use Modules\Communications\DataTransferObjects\WhatsApp\WhatsAppSendResult;
use Modules\Communications\Enums\WhatsAppMediaType;
use Modules\Communications\Exceptions\WhatsAppGatewayNotConfiguredException;
use Modules\Communications\Exceptions\WhatsAppGatewayRejectedException;
use Modules\Communications\Exceptions\WhatsAppTemplateNotFoundException;
use Modules\Communications\Exceptions\WhatsAppTemplateVariablesMissingException;
use Modules\Communications\Models\WhatsAppGateway;
use Modules\Communications\Models\WhatsAppTemplate;

final class WhatsAppService implements WhatsAppSender
{
    /**
     * @param  string|list<string>  $recipients  E.164 phone numbers or Meta BSUIDs.
     */
    public function sendText(string|array $recipients, string $message, ?string $gatewayName = null): WhatsAppSendResult
    {
        throw_if(mb_trim($message) === '', InvalidArgumentException::class, 'WhatsApp recipients and message are required.');

        return $this->sendToRecipients($recipients, [
            'type' => 'text',
            'text' => [
                'preview_url' => false,
                'body' => $message,
            ],
        ], $gatewayName);
    }

    /**
     * @param  string|list<string>  $recipients  E.164 phone numbers or Meta BSUIDs.
     * @param  array<string, scalar|null>  $variables  Values keyed by the local template parameter names.
     */
    public function sendTemplate(
        string|array $recipients,
        string $templateKey,
        array $variables = [],
        ?string $gatewayName = null,
    ): WhatsAppSendResult {
        $template = WhatsAppTemplate::query()->where('key', $templateKey)->first();

        throw_if($template === null, WhatsAppTemplateNotFoundException::class, $templateKey);

        $parameters = [];
        $missingVariables = [];

        foreach ($template->parameter_names as $parameterName) {
            $value = $variables[$parameterName] ?? null;

            if (! is_scalar($value) || ! filled($value)) {
                $missingVariables[] = $parameterName;

                continue;
            }

            $parameters[] = [
                'type' => 'text',
                'text' => (string) $value,
            ];
        }

        throw_if($missingVariables !== [], WhatsAppTemplateVariablesMissingException::class, $templateKey, $missingVariables);

        $templatePayload = [
            'name' => $template->template_name,
            'language' => ['code' => $template->language_code],
        ];

        if ($parameters !== []) {
            $templatePayload['components'] = [[
                'type' => 'body',
                'parameters' => $parameters,
            ]];
        }

        return $this->sendToRecipients($recipients, [
            'type' => 'template',
            'template' => $templatePayload,
        ], $gatewayName);
    }

    /**
     * @param  string|list<string>  $recipients  E.164 phone numbers or Meta BSUIDs.
     */
    public function sendMedia(
        string|array $recipients,
        WhatsAppMediaType $type,
        string $media,
        ?string $caption = null,
        ?string $filename = null,
        ?string $gatewayName = null,
    ): WhatsAppSendResult {
        $media = mb_trim($media);
        $isUrl = filter_var($media, FILTER_VALIDATE_URL) !== false;

        if ($isUrl) {
            $url = parse_url($media);

            throw_if(
                ! is_array($url) || ($url['scheme'] ?? null) !== 'https' || ! isset($url['host']) || isset($url['user']) || isset($url['pass']),
                InvalidArgumentException::class,
                'WhatsApp media must be an HTTPS URL or media ID.',
            );
        } else {
            throw_if(preg_match('/\A[0-9]+\z/', $media) !== 1, InvalidArgumentException::class, 'WhatsApp media must be an HTTPS URL or media ID.');
        }

        if (! $type->supportsCaption() && filled($caption)) {
            throw new InvalidArgumentException('This WhatsApp media type does not support captions.');
        }

        if ($filename !== null && ($type !== WhatsAppMediaType::Document || basename($filename) !== $filename || mb_strlen($filename) > 255)) {
            throw new InvalidArgumentException('A filename is only supported for documents and must be a plain filename of 255 characters or fewer.');
        }

        $mediaKey = $isUrl ? 'link' : 'id';
        $mediaPayload = [$mediaKey => $media];

        if ($type->supportsCaption() && filled($caption)) {
            $mediaPayload['caption'] = $caption;
        }

        if ($filename !== null) {
            $mediaPayload['filename'] = $filename;
        }

        return $this->sendToRecipients($recipients, [
            'type' => $type->value,
            $type->value => $mediaPayload,
        ], $gatewayName);
    }

    /**
     * @param  string|list<string>  $recipients  E.164 phone numbers or Meta BSUIDs.
     * @param  array<string, mixed>  $message
     */
    private function sendToRecipients(string|array $recipients, array $message, ?string $gatewayName): WhatsAppSendResult
    {
        $recipients = is_string($recipients) ? [$recipients] : array_values($recipients);
        $recipients = array_map(mb_trim(...), $recipients);

        throw_if($recipients === [] || in_array('', $recipients, true), InvalidArgumentException::class, 'WhatsApp recipients and message are required.');

        foreach ($recipients as $recipient) {
            $isPhoneNumber = preg_match('/\A\+?[1-9][0-9]{1,14}\z/', $recipient) === 1;
            $isBusinessScopedUserId = preg_match('/\AUS\.[A-Za-z0-9._-]{1,190}\z/', $recipient) === 1;

            throw_if(! $isPhoneNumber && ! $isBusinessScopedUserId, InvalidArgumentException::class, 'WhatsApp recipients must be valid E.164 phone numbers or Meta BSUIDs.');
        }

        $gatewayQuery = WhatsAppGateway::query()->where('is_enabled', true);

        if ($gatewayName === null) {
            $gatewayQuery->where('is_default', true);
        } else {
            $gatewayQuery->where('name', $gatewayName);
        }

        $gateway = $gatewayQuery->orderBy('id')->first();

        throw_if($gateway === null, WhatsAppGatewayNotConfiguredException::class);

        $messageIds = [];

        foreach ($recipients as $recipient) {
            $messageIds[] = $this->sendToRecipient($gateway, $recipient, $message);
        }

        return new WhatsAppSendResult($gateway->name, $messageIds);
    }

    /**
     * @param  array<string, mixed>  $message
     */
    private function sendToRecipient(WhatsAppGateway $gateway, string $recipient, array $message): string
    {
        $apiVersion = config('services.whatsapp.graph_api_version', 'v25.0');
        $usesPhoneNumber = preg_match('/\A\+?[1-9][0-9]{1,14}\z/', $recipient) === 1;
        $recipientField = $usesPhoneNumber ? 'to' : 'recipient';
        $recipientValue = $usesPhoneNumber ? mb_ltrim($recipient, '+') : $recipient;

        try {
            $response = Http::asJson()
                ->acceptJson()
                ->connectTimeout(3)
                ->timeout(10)
                ->withToken($gateway->access_token)
                ->post("https://graph.facebook.com/{$apiVersion}/{$gateway->phone_number_id}/messages", [
                    'messaging_product' => 'whatsapp',
                    'recipient_type' => 'individual',
                    $recipientField => $recipientValue,
                    ...$message,
                ]);
        } catch (ConnectionException) {
            throw new WhatsAppGatewayRejectedException($gateway->name);
        }

        if (! $response->successful()) {
            throw new WhatsAppGatewayRejectedException($gateway->name);
        }

        $messageId = $response->json('messages.0.id');

        throw_if(! is_string($messageId) || $messageId === '', WhatsAppGatewayRejectedException::class, $gateway->name);

        return $messageId;
    }
}
