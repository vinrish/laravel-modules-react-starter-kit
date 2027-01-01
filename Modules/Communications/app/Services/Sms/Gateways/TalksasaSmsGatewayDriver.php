<?php

declare(strict_types=1);

namespace Modules\Communications\Services\Sms\Gateways;

use DateTimeInterface;
use Illuminate\Support\Facades\Http;
use Modules\Communications\Contracts\SmsGatewayDriver;
use Modules\Communications\DataTransferObjects\Sms\SmsMessageData;
use Modules\Communications\Exceptions\SmsGatewayNotConfiguredException;
use Modules\Communications\Exceptions\SmsGatewayRejectedException;
use Modules\Communications\Models\SmsGateway;

final class TalksasaSmsGatewayDriver implements SmsGatewayDriver
{
    /**
     * @return list<array<string, mixed>>
     */
    public function send(SmsGateway $gateway, SmsMessageData $message): array
    {
        $credentials = $gateway->credentials;
        $apiToken = $credentials['api_token'] ?? null;
        $senderId = $credentials['sender_id'] ?? null;

        throw_if(! is_string($apiToken) || ! is_string($senderId), SmsGatewayNotConfiguredException::class);

        $payload = [
            'recipient' => implode(',', $message->recipients),
            'sender_id' => $senderId,
            'type' => 'plain',
            'message' => $message->message,
        ];

        if ($message->scheduledAt instanceof DateTimeInterface) {
            $payload['schedule_time'] = $message->scheduledAt->format('Y-m-d H:i');
        }

        if ($message->dltTemplateId !== null) {
            $payload['dlt_template_id'] = $message->dltTemplateId;
        }

        $response = Http::asJson()
            ->acceptJson()
            ->connectTimeout(3)
            ->timeout(10)
            ->withToken($apiToken)
            ->post('https://bulksms.talksasa.com/api/v3/sms/send', $payload)
            ->throw();

        if ($response->json('status') !== 'success') {
            throw new SmsGatewayRejectedException($gateway->name);
        }

        return [$response->json() ?? []];
    }
}
