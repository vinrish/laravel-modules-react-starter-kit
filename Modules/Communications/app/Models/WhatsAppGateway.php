<?php

declare(strict_types=1);

namespace Modules\Communications\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property string $name
 * @property string $phone_number_id
 * @property string $access_token
 * @property ?string $app_secret
 * @property ?string $webhook_verify_token
 * @property bool $is_enabled
 * @property bool $is_default
 */
#[Fillable([
    'name',
    'phone_number_id',
    'access_token',
    'app_secret',
    'webhook_verify_token',
    'is_enabled',
    'is_default',
])]
#[Hidden([
    'access_token',
    'app_secret',
    'webhook_verify_token',
])]
final class WhatsAppGateway extends Model
{
    protected $table = 'whatsapp_gateways';

    /**
     * @return array<string, string|class-string>
     */
    public function casts(): array
    {
        return [
            'access_token' => 'encrypted',
            'app_secret' => 'encrypted',
            'webhook_verify_token' => 'encrypted',
            'is_enabled' => 'boolean',
            'is_default' => 'boolean',
        ];
    }

    public function incomingMessages(): HasMany
    {
        return $this->hasMany(WhatsAppIncomingMessage::class, 'whatsapp_gateway_id');
    }

    public function outgoingMessages(): HasMany
    {
        return $this->hasMany(WhatsAppOutgoingMessage::class, 'whatsapp_gateway_id');
    }
}
