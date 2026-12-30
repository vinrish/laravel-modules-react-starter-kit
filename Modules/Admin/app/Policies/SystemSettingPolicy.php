<?php

declare(strict_types=1);

namespace Modules\Admin\Policies;

use Modules\Auth\Models\User;
use Modules\Role\Enums\PermissionName;

final class SystemSettingPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::ViewSystemSettings->value);
    }

    public function update(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::UpdateSystemSettings->value);
    }

    public function toggleIpWhitelist(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::ToggleIpWhitelist->value);
    }
}
