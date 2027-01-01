<?php

declare(strict_types=1);

namespace Modules\Communications\Events;

use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;
use Modules\Communications\Models\WhatsAppIncomingMessage;

final class WhatsAppMessageReceived
{
    use Dispatchable, SerializesModels;

    public function __construct(public WhatsAppIncomingMessage $message) {}
}
