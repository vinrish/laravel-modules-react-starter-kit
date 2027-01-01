<?php

declare(strict_types=1);

namespace Modules\Communications\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property string $name
 * @property string $key
 * @property string $subject
 * @property string $body
 */
#[Fillable([
    'name',
    'key',
    'subject',
    'body',
])]
final class EmailTemplate extends Model
{
    /**
     * @return list<string>
     */
    public function variables(): array
    {
        preg_match_all('/\{\{\s*([A-Za-z][A-Za-z0-9_]*)\s*\}\}/', $this->subject.' '.$this->body, $matches);

        return array_values(array_unique($matches[1] ?? []));
    }
}
