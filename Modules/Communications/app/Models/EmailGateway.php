<?php

declare(strict_types=1);

namespace Modules\Communications\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Model;
use Modules\Communications\Enums\EmailEncryption;

/**
 * @property int $id
 * @property string $name
 * @property string $host
 * @property int $port
 * @property EmailEncryption $encryption
 * @property string|null $username
 * @property string|null $password
 * @property string $from_address
 * @property string $from_name
 * @property bool $is_enabled
 * @property bool $is_default
 */
#[Fillable([
    'name',
    'host',
    'port',
    'encryption',
    'username',
    'password',
    'from_address',
    'from_name',
    'is_enabled',
    'is_default',
])]
#[Hidden([
    'password',
])]
final class EmailGateway extends Model
{
    /**
     * @return array<string, string|class-string>
     */
    public function casts(): array
    {
        return [
            'encryption' => EmailEncryption::class,
            'password' => 'encrypted',
            'port' => 'integer',
            'is_enabled' => 'boolean',
            'is_default' => 'boolean',
        ];
    }
}
