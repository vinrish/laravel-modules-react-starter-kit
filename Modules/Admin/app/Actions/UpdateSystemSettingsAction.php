<?php

declare(strict_types=1);

namespace Modules\Admin\Actions;

use Modules\Admin\Models\SystemSetting;

final readonly class UpdateSystemSettingsAction
{
    /**
     * Update multiple system settings key-value pairs.
     *
     * @param  array<string, mixed>  $settings
     * @return array<string, mixed>
     */
    public function handle(array $settings): array
    {
        foreach ($settings as $key => $value) {
            if ($value !== null) {
                SystemSetting::set($key, $value);
            }
        }

        return SystemSetting::getAll();
    }
}
