<?php

declare(strict_types=1);

namespace Modules\Communications\Contracts;

use Modules\Communications\DataTransferObjects\Sms\SmsMessageData;
use Modules\Communications\Models\SmsGateway;

interface SmsGatewayDriver
{
    /**
     * @return list<array<string, mixed>>
     */
    public function send(SmsGateway $gateway, SmsMessageData $message): array;
}
