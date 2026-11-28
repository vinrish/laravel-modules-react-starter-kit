<?php

declare(strict_types=1);

namespace Modules\Admin\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;
use Spatie\Activitylog\Models\Concerns\LogsActivity;
use Spatie\Activitylog\Support\LogOptions;

/**
 * @property string $key
 * @property string|null $value
 * @property string $group
 * @property string $type
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['key', 'value', 'group', 'type'])]
final class SystemSetting extends Model
{
    use LogsActivity;

    /**
     * Default system setting configurations.
     *
     * @var array<string, array{value: mixed, group: string, type: string}>
     */
    public const DEFAULTS = [
        'theme' => ['value' => 'system', 'group' => 'appearance', 'type' => 'string'],
        'theme_color' => ['value' => 'neutral', 'group' => 'appearance', 'type' => 'string'],
        'language' => ['value' => 'en', 'group' => 'localization', 'type' => 'string'],
        'fallback_language' => ['value' => 'en', 'group' => 'localization', 'type' => 'string'],
        'timezone' => ['value' => 'UTC', 'group' => 'localization', 'type' => 'string'],
        'date_format' => ['value' => 'YYYY-MM-DD', 'group' => 'localization', 'type' => 'string'],
        'time_format' => ['value' => '24h', 'group' => 'localization', 'type' => 'string'],
        'ip_whitelist_enabled' => ['value' => false, 'group' => 'security', 'type' => 'boolean'],
        'ip_whitelist_mode' => ['value' => 'block', 'group' => 'security', 'type' => 'string'],
    ];

    /**
     * Indicates if the IDs are auto-incrementing.
     */
    public $incrementing = false;

    /**
     * The primary key associated with the table.
     */
    protected $primaryKey = 'key';

    /**
     * The "type" of the primary key ID.
     */
    protected $keyType = 'string';

    /**
     * Retrieve a system setting value by key with fallback.
     */
    public static function get(string $key, mixed $default = null): mixed
    {
        $setting = self::query()->find($key);

        if ($setting === null) {
            return $default ?? (self::DEFAULTS[$key]['value'] ?? null);
        }

        return self::castValue($setting->value, $setting->type);
    }

    /**
     * Store or update a system setting value.
     */
    public static function set(string $key, mixed $value, ?string $group = null, ?string $type = null): void
    {
        $group ??= self::DEFAULTS[$key]['group'] ?? 'general';
        $type ??= self::DEFAULTS[$key]['type'] ?? self::inferType($value);

        $storedValue = match ($type) {
            'boolean' => $value ? '1' : '0',
            'json', 'array' => json_encode($value),
            default => (string) $value,
        };

        self::query()->updateOrCreate(
            ['key' => $key],
            [
                'value' => $storedValue,
                'group' => $group,
                'type' => $type,
            ]
        );
    }

    /**
     * Get all settings merged with system defaults.
     *
     * @return array<string, mixed>
     */
    public static function getAll(): array
    {
        $stored = self::query()->get()->keyBy('key');
        $result = [];

        foreach (self::DEFAULTS as $key => $meta) {
            if ($stored->has($key)) {
                $item = $stored->get($key);
                $result[$key] = self::castValue($item->value, $item->type);
            } else {
                $result[$key] = $meta['value'];
            }
        }

        // Include any additional dynamic settings not in defaults
        foreach ($stored as $key => $item) {
            if (! isset($result[$key])) {
                $result[$key] = self::castValue($item->value, $item->type);
            }
        }

        return $result;
    }

    public function getActivitylogOptions(): LogOptions
    {
        $attributes = ['key', 'group', 'type'];

        if (array_key_exists($this->key, self::DEFAULTS)) {
            $attributes[] = 'value';
        }

        return LogOptions::defaults()
            ->logOnly($attributes)
            ->logOnlyDirty()
            ->dontLogEmptyChanges();
    }

    /**
     * Cast string value from database to native type.
     */
    private static function castValue(?string $value, string $type): mixed
    {
        if ($value === null) {
            return null;
        }

        return match ($type) {
            'boolean', 'bool' => filter_var($value, FILTER_VALIDATE_BOOLEAN),
            'integer', 'int' => (int) $value,
            'float' => (float) $value,
            'json', 'array' => json_decode($value, true),
            default => $value,
        };
    }

    /**
     * Infer type from PHP value.
     */
    private static function inferType(mixed $value): string
    {
        if (is_bool($value)) {
            return 'boolean';
        }

        if (is_int($value)) {
            return 'integer';
        }

        if (is_array($value)) {
            return 'json';
        }

        return 'string';
    }
}
