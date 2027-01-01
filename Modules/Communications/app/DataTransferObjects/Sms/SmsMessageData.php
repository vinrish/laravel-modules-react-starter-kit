<?php

declare(strict_types=1);

namespace Modules\Communications\DataTransferObjects\Sms;

use DateTimeInterface;

final readonly class SmsMessageData
{
    /**
     * @param  non-empty-list<string>  $recipients
     */
    public function __construct(
        public array $recipients,
        public string $message,
        public ?DateTimeInterface $scheduledAt = null,
        public ?string $dltTemplateId = null,
    ) {}
}
