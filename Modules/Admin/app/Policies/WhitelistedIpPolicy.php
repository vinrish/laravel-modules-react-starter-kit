<?php

declare(strict_types=1);

namespace Modules\Admin\Policies;

use Modules\Auth\Models\User;
use Modules\Role\Enums\PermissionName;

final class WhitelistedIpPolicy
{
    public function create(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::CreateWhitelistedIp->value);
    }

    public function update(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::UpdateWhitelistedIp->value);
    }

    public function delete(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::DeleteWhitelistedIp->value);
    }

    public function toggle(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::ToggleWhitelistedIp->value);
    }
}
