<?php

declare(strict_types=1);

namespace Modules\Role\Policies;

use Modules\Auth\Models\User;
use Modules\Role\Enums\PermissionName;

final class RolePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::ViewAllRoles->value);
    }

    public function view(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::ViewRole->value);
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::CreateRole->value);
    }

    public function update(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::EditRole->value);
    }

    public function delete(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::DeleteRole->value);
    }
}
