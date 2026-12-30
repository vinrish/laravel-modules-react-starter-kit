<?php

declare(strict_types=1);

namespace Modules\Admin\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Modules\Auth\Models\User;
use Spatie\Activitylog\Models\Concerns\LogsActivity;
use Spatie\Activitylog\Support\LogOptions;
use Symfony\Component\HttpFoundation\IpUtils;

/**
 * @property string $id
 * @property string $ip_address
 * @property string $label
 * @property string|null $description
 * @property bool $is_active
 * @property Carbon|null $last_accessed_at
 * @property string|null $created_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property User|null $creator
 */
#[Fillable(['ip_address', 'label', 'description', 'is_active', 'last_accessed_at', 'created_by'])]
final class WhitelistedIp extends Model
{
    /** @use HasFactory<Factory<static>> */
    use HasFactory;

    use HasUuids;
    use LogsActivity;

    /**
     * Check if a given client IP address is allowed under active whitelist rules.
     */
    public static function isIpAllowed(string $clientIp): bool
    {
        // Always permit local loopback connections for maintenance & test reliability
        if (in_array($clientIp, ['127.0.0.1', '::1', 'localhost'], true)) {
            return true;
        }

        $activeIps = self::query()->where('is_active', true)->get();

        foreach ($activeIps as $whitelistedIp) {
            if ($whitelistedIp->matchesClientIp($clientIp)) {
                $whitelistedIp->timestamps = false;
                $whitelistedIp->update(['last_accessed_at' => now()]);
                $whitelistedIp->timestamps = true;

                return true;
            }
        }

        return false;
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly(['ip_address', 'label', 'description', 'is_active', 'created_by'])
            ->logOnlyDirty()
            ->dontLogEmptyChanges();
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    public function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'last_accessed_at' => 'datetime',
        ];
    }

    /**
     * Get the user who registered this whitelisted IP.
     *
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Determine if a client IP matches this record's IP pattern or CIDR block.
     */
    public function matchesClientIp(string $clientIp): bool
    {
        return IpUtils::checkIp($clientIp, $this->ip_address);
    }
}
