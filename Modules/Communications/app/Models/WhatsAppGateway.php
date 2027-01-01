<?php

declare(strict_types=1);

namespace Modules\Communications\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property string $name
 * @property string $phone_number_id
 * @property string $access_token
 * @property bool $is_enabled
 * @property bool $is_default
 */
#[Fillable([
    'name',
    'phone_number_id',
    'access_token',
    'is_enabled',
    'is_default',
])]
#[Hidden([
    'access_token',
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
            'is_enabled' => 'boolean',
            'is_default' => 'boolean',
        ];
    }
}
