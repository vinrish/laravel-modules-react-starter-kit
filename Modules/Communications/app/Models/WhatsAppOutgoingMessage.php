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
 * @property string $recipient_id
 * @property string $text
 * @property \Illuminate\Support\Carbon $message_at
 */
#[Fillable([
    'whatsapp_gateway_id',
    'message_id',
    'recipient_id',
    'text',
    'message_at',
])]
final class WhatsAppOutgoingMessage extends Model
{
    protected $table = 'whatsapp_outgoing_messages';

    /**
     * @return array<string, string|class-string>
     */
    public function casts(): array
    {
        return [
            'message_at' => 'immutable_datetime',
        ];
    }

    public function whatsAppGateway(): BelongsTo
    {
        return $this->belongsTo(WhatsAppGateway::class, 'whatsapp_gateway_id');
    }
}
