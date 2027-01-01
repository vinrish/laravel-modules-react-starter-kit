<?php

declare(strict_types=1);

namespace Modules\Communications\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int|null $email_gateway_id
 * @property string $message_id
 * @property string|null $provider_message_id
 * @property string $contact_email
 * @property string $sender_email
 * @property string $recipient_email
 * @property string|null $sender_name
 * @property string $subject
 * @property string $body
 * @property string $direction
 * @property \Illuminate\Support\Carbon|null $message_at
 */
#[Fillable([
    'email_gateway_id',
    'message_id',
    'provider_message_id',
    'contact_email',
    'sender_email',
    'recipient_email',
    'sender_name',
    'subject',
    'body',
    'direction',
    'message_at',
])]
final class EmailInboxMessage extends Model
{
    /**
     * @return array<string, string>
     */
    public function casts(): array
    {
        return [
            'message_at' => 'datetime',
        ];
    }

    public function emailGateway(): BelongsTo
    {
        return $this->belongsTo(EmailGateway::class);
    }
}
