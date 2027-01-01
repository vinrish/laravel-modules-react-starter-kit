<?php

declare(strict_types=1);

namespace Modules\Communications\Services\Sms\Gateways;

use DateTimeInterface;
use Illuminate\Support\Facades\Http;
use Modules\Communications\Contracts\SmsGatewayDriver;
use Modules\Communications\DataTransferObjects\Sms\SmsMessageData;
use Modules\Communications\Exceptions\SmsGatewayFeatureNotSupportedException;
use Modules\Communications\Exceptions\SmsGatewayNotConfiguredException;
use Modules\Communications\Models\SmsGateway;

final class TwilioSmsGatewayDriver implements SmsGatewayDriver
{
    /**
     * @return list<array<string, mixed>>
     */
    public function send(SmsGateway $gateway, SmsMessageData $message): array
    {
        throw_if($message->scheduledAt instanceof DateTimeInterface || $message->dltTemplateId !== null, SmsGatewayFeatureNotSupportedException::class, 'Twilio');

        $credentials = $gateway->credentials;
        $accountSid = $credentials['account_sid'] ?? null;
        $authToken = $credentials['auth_token'] ?? null;
        $from = $credentials['from'] ?? null;

        throw_if(! is_string($accountSid) || ! is_string($authToken) || ! is_string($from), SmsGatewayNotConfiguredException::class);

        $url = sprintf(
            'https://api.twilio.com/2010-04-01/Accounts/%s/Messages.json',
            rawurlencode($accountSid),
        );
        $responses = [];

        foreach ($message->recipients as $recipient) {
            $response = Http::asForm()
                ->connectTimeout(3)
                ->timeout(10)
                ->withBasicAuth($accountSid, $authToken)
                ->post($url, [
                    'To' => $recipient,
                    'From' => $from,
                    'Body' => $message->message,
                ])
                ->throw();

            $responses[] = $response->json() ?? [];
        }

        return $responses;
    }
}
