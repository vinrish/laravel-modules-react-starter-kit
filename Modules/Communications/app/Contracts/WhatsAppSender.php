<?php

declare(strict_types=1);

namespace Modules\Communications\Contracts;

use Modules\Communications\DataTransferObjects\WhatsApp\WhatsAppSendResult;
use Modules\Communications\Enums\WhatsAppMediaType;

interface WhatsAppSender
{
    /**
     * @param  string|list<string>  $recipients  E.164 phone numbers or Meta BSUIDs.
     */
    public function sendText(string|array $recipients, string $message, ?string $gatewayName = null): WhatsAppSendResult;

    /**
     * @param  string|list<string>  $recipients  E.164 phone numbers or Meta BSUIDs.
     * @param  array<string, scalar|null>  $variables  Values keyed by the local template parameter names.
     */
    public function sendTemplate(
        string|array $recipients,
        string $templateKey,
        array $variables = [],
        ?string $gatewayName = null,
    ): WhatsAppSendResult;

    /**
     * @param  string|list<string>  $recipients  E.164 phone numbers or Meta BSUIDs.
     * @param  string  $media  An HTTPS media URL or a media ID previously uploaded to Meta.
     */
    public function sendMedia(
        string|array $recipients,
        WhatsAppMediaType $type,
        string $media,
        ?string $caption = null,
        ?string $filename = null,
        ?string $gatewayName = null,
    ): WhatsAppSendResult;
}
