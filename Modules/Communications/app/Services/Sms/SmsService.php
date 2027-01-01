<?php

declare(strict_types=1);

namespace Modules\Communications\Services\Sms;

use DateTimeInterface;
use InvalidArgumentException;
use Modules\Communications\Contracts\SmsSender;
use Modules\Communications\DataTransferObjects\Sms\SmsMessageData;
use Modules\Communications\DataTransferObjects\Sms\SmsSendResult;
use Modules\Communications\Enums\SmsGatewayProvider;
use Modules\Communications\Exceptions\SmsGatewayNotConfiguredException;
use Modules\Communications\Models\SmsGateway;
use Modules\Communications\Services\Sms\Gateways\NexmoSmsGatewayDriver;
use Modules\Communications\Services\Sms\Gateways\TalksasaSmsGatewayDriver;
use Modules\Communications\Services\Sms\Gateways\TwilioSmsGatewayDriver;

final readonly class SmsService implements SmsSender
{
    public function __construct(
        private TwilioSmsGatewayDriver $twilio,
        private NexmoSmsGatewayDriver $nexmo,
        private TalksasaSmsGatewayDriver $talksasa,
        private SmsTemplateService $templates,
    ) {}

    /**
     * @param  string|list<string>  $recipients
     */
    public function sendSms(
        string|array $recipients,
        string $message,
        ?string $gatewayName = null,
        ?DateTimeInterface $scheduledAt = null,
        ?string $dltTemplateId = null,
    ): SmsSendResult {
        $recipients = is_string($recipients) ? [$recipients] : $recipients;
        $recipients = array_map(mb_trim(...), $recipients);

        throw_if($recipients === [] || in_array('', $recipients, true) || mb_trim($message) === '', InvalidArgumentException::class, 'SMS recipients and message are required.');

        $gatewayQuery = SmsGateway::query()->where('is_enabled', true);

        if ($gatewayName === null) {
            $gatewayQuery->where('is_default', true);
        } else {
            $gatewayQuery->where('name', $gatewayName);
        }

        $gateway = $gatewayQuery->orderBy('id')->first();

        throw_if($gateway === null, SmsGatewayNotConfiguredException::class);

        $driver = match ($gateway->provider) {
            SmsGatewayProvider::Twilio => $this->twilio,
            SmsGatewayProvider::Nexmo => $this->nexmo,
            SmsGatewayProvider::Talksasa => $this->talksasa,
        };

        $responses = $driver->send(
            $gateway,
            new SmsMessageData($recipients, $message, $scheduledAt, $dltTemplateId),
        );

        return new SmsSendResult($gateway->name, $gateway->provider, $responses);
    }

    /**
     * @param  string|list<string>  $recipients
     * @param  array<string, string|int|float|bool>  $variables
     */
    public function sendTemplate(
        string|array $recipients,
        string $templateKey,
        array $variables,
        ?string $gatewayName = null,
        ?DateTimeInterface $scheduledAt = null,
        ?string $dltTemplateId = null,
    ): SmsSendResult {
        return $this->sendSms(
            $recipients,
            $this->templates->render($templateKey, $variables),
            $gatewayName,
            $scheduledAt,
            $dltTemplateId,
        );
    }
}
