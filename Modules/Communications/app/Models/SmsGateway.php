<?php

declare(strict_types=1);

namespace Modules\Communications\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Model;
use Modules\Communications\Enums\SmsGatewayProvider;

/**
 * @property int $id
 * @property string $name
 * @property SmsGatewayProvider $provider
 * @property array<string, string> $credentials
 * @property bool $is_enabled
 * @property bool $is_default
 */
#[Fillable([
    'name',
    'provider',
    'credentials',
    'is_enabled',
    'is_default',
])]
#[Hidden([
    'credentials',
])]
final class SmsGateway extends Model
{
    /**
     * @return array<string, string|class-string>
     */
    public function casts(): array
    {
        return [
            'provider' => SmsGatewayProvider::class,
            'credentials' => 'encrypted:array',
            'is_enabled' => 'boolean',
            'is_default' => 'boolean',
        ];
    }
}
