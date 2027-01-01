<?php

declare(strict_types=1);

namespace Modules\Communications\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property string $name
 * @property string $key
 * @property string $template_name
 * @property string $language_code
 * @property list<string> $parameter_names
 */
#[Fillable([
    'name',
    'key',
    'template_name',
    'language_code',
    'parameter_names',
])]
final class WhatsAppTemplate extends Model
{
    protected $table = 'whatsapp_templates';

    /**
     * @return array<string, string|class-string>
     */
    public function casts(): array
    {
        return [
            'parameter_names' => 'array',
        ];
    }
}
