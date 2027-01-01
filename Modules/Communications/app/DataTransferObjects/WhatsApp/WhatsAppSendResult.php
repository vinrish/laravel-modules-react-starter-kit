<?php

declare(strict_types=1);

namespace Modules\Communications\DataTransferObjects\WhatsApp;

final readonly class WhatsAppSendResult
{
    /**
     * @param  list<string>  $messageIds
     */
    public function __construct(
        public string $gatewayName,
        public array $messageIds,
    ) {}
}
