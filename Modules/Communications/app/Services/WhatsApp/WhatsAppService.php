<?php

declare(strict_types=1);

namespace Modules\Communications\Services\WhatsApp;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;
use InvalidArgumentException;
use Modules\Communications\Contracts\WhatsAppSender;
use Modules\Communications\DataTransferObjects\WhatsApp\WhatsAppSendResult;
use Modules\Communications\Exceptions\WhatsAppGatewayNotConfiguredException;
use Modules\Communications\Exceptions\WhatsAppGatewayRejectedException;
use Modules\Communications\Models\WhatsAppGateway;

final class WhatsAppService implements WhatsAppSender
{
    /**
     * @param  string|list<string>  $recipients  E.164 phone numbers, optionally prefixed with +.
     */
    public function sendText(string|array $recipients, string $message, ?string $gatewayName = null): WhatsAppSendResult
    {
        $recipients = is_string($recipients) ? [$recipients] : array_values($recipients);
        $recipients = array_map(mb_trim(...), $recipients);

        throw_if($recipients === [] || in_array('', $recipients, true) || mb_trim($message) === '', InvalidArgumentException::class, 'WhatsApp recipients and message are required.');

        foreach ($recipients as $recipient) {
            throw_if(preg_match('/\A\+?[1-9][0-9]{1,14}\z/', $recipient) !== 1, InvalidArgumentException::class, 'WhatsApp recipients must be valid E.164 phone numbers.');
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
            $messageIds[] = $this->sendToRecipient($gateway, mb_ltrim($recipient, '+'), $message);
        }

        return new WhatsAppSendResult($gateway->name, $messageIds);
    }

    private function sendToRecipient(WhatsAppGateway $gateway, string $recipient, string $message): string
    {
        $apiVersion = config('services.whatsapp.graph_api_version', 'v25.0');

        try {
            $response = Http::asJson()
                ->acceptJson()
                ->connectTimeout(3)
                ->timeout(10)
                ->withToken($gateway->access_token)
                ->post("https://graph.facebook.com/{$apiVersion}/{$gateway->phone_number_id}/messages", [
                    'messaging_product' => 'whatsapp',
                    'recipient_type' => 'individual',
                    'to' => $recipient,
                    'type' => 'text',
                    'text' => [
                        'preview_url' => false,
                        'body' => $message,
                    ],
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
