<?php

declare(strict_types=1);

namespace Modules\Communications\Jobs;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Modules\Communications\Services\Email\EmailService;

final class SendEmailThroughGateway implements ShouldQueue
{
    use Dispatchable;
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;

    /**
     * @param  list<string>  $recipients
     */
    public function __construct(
        public int $emailGatewayId,
        public array $recipients,
        public Mailable $mailable,
    ) {}

    public function handle(EmailService $emailService): void
    {
        $emailService->sendQueuedEmail($this->emailGatewayId, $this->recipients, $this->mailable);
    }
}
