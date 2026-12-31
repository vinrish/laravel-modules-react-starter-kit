<?php

declare(strict_types=1);

namespace Modules\UserManagement\Policies;

use Modules\Auth\Models\User;
use Modules\Role\Enums\PermissionName;

final class UserPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::ViewAllUsers->value);
    }

    public function view(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::ViewUser->value);
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::CreateUser->value);
    }

    public function edit(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::EditUser->value);
    }

    public function update(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::UpdateUser->value);
    }

    public function delete(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::DeleteUser->value);
    }

    public function activate(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::ActivateUser->value);
    }

    public function deactivate(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::DeactivateUser->value);
    }
}
