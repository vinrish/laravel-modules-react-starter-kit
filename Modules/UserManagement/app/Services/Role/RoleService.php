<?php

declare(strict_types=1);

namespace Modules\Role\Services;

use Illuminate\Database\Eloquent\Collection;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

final class RoleService
{
    /**
     * Get all roles with permission and user counts.
     *
     * @return Collection<int, Role>
     */
    public function getAllRolesWithCounts(): Collection
    {
        return Role::query()
            ->withCount(['permissions', 'users'])
            ->orderBy('name')
            ->get();
    }

    /**
     * Get a role by its ID with loaded permissions.
     */
    public function findRoleWithPermissions(int|string $id): Role
    {
        return Role::query()
            ->with('permissions')
            ->withCount('users')
            ->findOrFail($id);
    }

    /**
     * Get all permissions in the system.
     *
     * @return Collection<int, Permission>
     */
    public function getAllPermissions(): Collection
    {
        return Permission::query()
            ->orderBy('name')
            ->get();
    }
}
