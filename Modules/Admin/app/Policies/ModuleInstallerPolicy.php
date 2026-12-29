<?php

declare(strict_types=1);

namespace Modules\Admin\Policies;

use Modules\Auth\Models\User;
use Modules\Role\Enums\PermissionName;

final class ModuleInstallerPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::ViewModuleInstaller->value);
    }

    public function install(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::InstallModule->value);
    }

    public function update(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::UpdateModule->value);
    }

    public function delete(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::DeleteModule->value);
    }
}
