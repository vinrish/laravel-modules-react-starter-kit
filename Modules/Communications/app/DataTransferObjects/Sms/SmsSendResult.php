<?php

declare(strict_types=1);

namespace Modules\Communications\DataTransferObjects\Sms;

use Modules\Communications\Enums\SmsGatewayProvider;

final readonly class SmsSendResult
{
    /**
     * @param  list<array<string, mixed>>  $responses
     */
    public function __construct(
        public string $gatewayName,
        public SmsGatewayProvider $provider,
        public array $responses,
    ) {}
}
