<?php

declare(strict_types=1);

namespace Modules\Communications\Contracts;

use DateTimeInterface;
use Modules\Communications\DataTransferObjects\Sms\SmsSendResult;

interface SmsSender
{
    /**
     * @param  string|list<string>  $recipients
     */
    public function sendSms(
        string|array $recipients,
        string $message,
        ?string $gatewayName = null,
        ?DateTimeInterface $scheduledAt = null,
        ?string $dltTemplateId = null,
    ): SmsSendResult;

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
    ): SmsSendResult;
}
