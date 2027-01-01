<?php

declare(strict_types=1);

namespace Modules\Communications\Services\Sms\Gateways;

use DateTimeInterface;
use Illuminate\Support\Facades\Http;
use Modules\Communications\Contracts\SmsGatewayDriver;
use Modules\Communications\DataTransferObjects\Sms\SmsMessageData;
use Modules\Communications\Exceptions\SmsGatewayFeatureNotSupportedException;
use Modules\Communications\Exceptions\SmsGatewayNotConfiguredException;
use Modules\Communications\Exceptions\SmsGatewayRejectedException;
use Modules\Communications\Models\SmsGateway;

final class NexmoSmsGatewayDriver implements SmsGatewayDriver
{
    /**
     * @return list<array<string, mixed>>
     */
    public function send(SmsGateway $gateway, SmsMessageData $message): array
    {
        throw_if($message->scheduledAt instanceof DateTimeInterface || $message->dltTemplateId !== null, SmsGatewayFeatureNotSupportedException::class, 'Nexmo');

        $credentials = $gateway->credentials;
        $apiKey = $credentials['api_key'] ?? null;
        $apiSecret = $credentials['api_secret'] ?? null;
        $from = $credentials['from'] ?? null;

        throw_if(! is_string($apiKey) || ! is_string($apiSecret) || ! is_string($from), SmsGatewayNotConfiguredException::class);

        $responses = [];

        foreach ($message->recipients as $recipient) {
            $response = Http::asForm()
                ->connectTimeout(3)
                ->timeout(10)
                ->withBasicAuth($apiKey, $apiSecret)
                ->post('https://rest.nexmo.com/sms/json', [
                    'from' => $from,
                    'to' => $recipient,
                    'text' => $message->message,
                ])
                ->throw();

            $payload = $response->json();

            if (! is_array($payload)) {
                throw new SmsGatewayRejectedException($gateway->name);
            }

            $providerMessages = $payload['messages'] ?? null;
            $providerMessage = is_array($providerMessages) && is_array($providerMessages[0] ?? null)
                ? $providerMessages[0]
                : null;

            if (($providerMessage['status'] ?? null) !== '0') {
                throw new SmsGatewayRejectedException($gateway->name);
            }

            $responses[] = $payload;
        }

        return $responses;
    }
}
