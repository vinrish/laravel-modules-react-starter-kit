<?php

declare(strict_types=1);

namespace Modules\Communications\Mail;

use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

final class EmailTemplateMailable extends Mailable
{
    public function __construct(private string $emailSubject, private string $body) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: $this->emailSubject);
    }

    public function content(): Content
    {
        return new Content(htmlString: $this->body);
    }
}
