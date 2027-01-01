<?php

declare(strict_types=1);

namespace Modules\Communications\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int|null $whatsapp_gateway_id
 * @property string $message_id
 * @property string $sender_id
 * @property string|null $sender_user_id
 * @property string|null $sender_name
 * @property string $type
 * @property string|null $text
 * @property string|null $media_id
 * @property array<string, mixed> $payload
 * @property \Illuminate\Support\Carbon|null $message_at
 */
#[Fillable([
    'whatsapp_gateway_id',
    'message_id',
    'sender_id',
    'sender_user_id',
    'sender_name',
    'type',
    'text',
    'media_id',
    'payload',
    'message_at',
])]
final class WhatsAppIncomingMessage extends Model
{
    protected $table = 'whatsapp_incoming_messages';

    /**
     * @return array<string, string|class-string>
     */
    public function casts(): array
    {
        return [
            'payload' => 'array',
            'message_at' => 'immutable_datetime',
        ];
    }

    public function whatsAppGateway(): BelongsTo
    {
        return $this->belongsTo(WhatsAppGateway::class, 'whatsapp_gateway_id');
    }
}
