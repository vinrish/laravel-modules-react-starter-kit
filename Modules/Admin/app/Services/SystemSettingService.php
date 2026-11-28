<?php

declare(strict_types=1);

namespace Modules\Admin\Services;

use DateTimeZone;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Modules\Admin\Models\SystemSetting;
use Modules\Admin\Models\WhitelistedIp;

final readonly class SystemSettingService
{
    /**
     * Get all system settings merged with defaults.
     *
     * @return array<string, mixed>
     */
    public function getSettings(): array
    {
        return array_diff_key(
            SystemSetting::getAll(),
            array_flip([...SystemSetting::LANDING_PAGE_KEYS, SystemSetting::WEBSITE_PAGES_KEY])
        );
    }

    /**
     * Get paginated whitelisted IPs with search and status filtering.
     *
     * @param  array{search?: ?string, status?: ?string}  $filters
     * @return LengthAwarePaginator<WhitelistedIp>
     */
    public function getPaginatedWhitelistedIps(array $filters = [], int $perPage = 10): LengthAwarePaginator
    {
        $search = $filters['search'] ?? null;
        $status = $filters['status'] ?? null;

        return WhitelistedIp::query()
            ->with('creator')
            ->when($search, function (Builder $query, string $search): void {
                $query->where(function (Builder $q) use ($search): void {
                    $q->where('ip_address', 'like', "%{$search}%")
                        ->orWhere('label', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%");
                });
            })
            ->when($status !== null && $status !== '' && $status !== 'all', function (Builder $query) use ($status): void {
                if ($status === 'active') {
                    $query->where('is_active', true);
                } elseif ($status === 'inactive') {
                    $query->where('is_active', false);
                }
            })
            ->latest('created_at')
            ->paginate($perPage)
            ->withQueryString();
    }

    /**
     * Get operational statistics for system settings and security controls.
     *
     * @return array{
     *     total_ips: int,
     *     active_ips: int,
     *     inactive_ips: int,
     *     whitelist_enabled: bool,
     *     whitelist_mode: string,
     *     current_theme: string,
     *     current_language: string
     * }
     */
    public function getStats(): array
    {
        return [
            'total_ips' => WhitelistedIp::query()->count(),
            'active_ips' => WhitelistedIp::query()->where('is_active', true)->count(),
            'inactive_ips' => WhitelistedIp::query()->where('is_active', false)->count(),
            'whitelist_enabled' => (bool) SystemSetting::get('ip_whitelist_enabled', false),
            'whitelist_mode' => (string) SystemSetting::get('ip_whitelist_mode', 'block'),
            'current_theme' => (string) SystemSetting::get('theme', 'system'),
            'current_language' => (string) SystemSetting::get('language', 'en'),
        ];
    }

    /**
     * Supported application languages with metadata.
     *
     * @return array<int, array{code: string, name: string, native: string, dir: string}>
     */
    public function getAvailableLanguages(): array
    {
        return [
            ['code' => 'en', 'name' => 'English', 'native' => 'English', 'dir' => 'ltr'],
            ['code' => 'es', 'name' => 'Spanish', 'native' => 'Español', 'dir' => 'ltr'],
            ['code' => 'fr', 'name' => 'French', 'native' => 'Français', 'dir' => 'ltr'],
            ['code' => 'de', 'name' => 'German', 'native' => 'Deutsch', 'dir' => 'ltr'],
            ['code' => 'ar', 'name' => 'Arabic', 'native' => 'العربية', 'dir' => 'rtl'],
            ['code' => 'zh', 'name' => 'Chinese (Simplified)', 'native' => '简体中文', 'dir' => 'ltr'],
            ['code' => 'pt', 'name' => 'Portuguese', 'native' => 'Português', 'dir' => 'ltr'],
            ['code' => 'ja', 'name' => 'Japanese', 'native' => '日本語', 'dir' => 'ltr'],
            ['code' => 'it', 'name' => 'Italian', 'native' => 'Italiano', 'dir' => 'ltr'],
            ['code' => 'ru', 'name' => 'Russian', 'native' => 'Русский', 'dir' => 'ltr'],
        ];
    }

    /**
     * Common system timezones for localization settings.
     *
     * @return array<int, string>
     */
    public function getAvailableTimezones(): array
    {
        return DateTimeZone::listIdentifiers(DateTimeZone::ALL);
    }
}
