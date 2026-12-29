<?php

declare(strict_types=1);

namespace Modules\Admin\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;
use Modules\Admin\Http\Requests\IndexDashboardRequest;
use Modules\Auth\Models\User;
use Modules\Role\Enums\PermissionName;
use Modules\Role\Enums\RoleName;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

final readonly class DashboardController
{
    /**
     * Display the admin dashboard.
     */
    public function index(IndexDashboardRequest $request): Response
    {
        $canViewUsers = $request->user()?->can('viewAny', User::class) ?? false;
        $canViewRoles = $request->user()?->can(PermissionName::ViewAllRoles->value) ?? false;
        $canCreateRoles = $request->user()?->can(PermissionName::CreateRole->value) ?? false;

        $totalUsers = $canViewUsers ? User::query()->count() : 0;
        $teachersCount = $canViewUsers ? User::query()->role(RoleName::Teacher->value)->count() : 0;
        $studentsCount = $canViewUsers ? User::query()->role(RoleName::Student->value)->count() : 0;
        $parentsCount = $canViewUsers ? User::query()->role(RoleName::Parent->value)->count() : 0;
        $adminsCount = $canViewUsers ? User::query()->role(RoleName::Admin->value)->count() : 0;
        $totalRoles = $canViewRoles ? Role::query()->count() : 0;
        $totalPermissions = $canViewRoles ? Permission::query()->count() : 0;

        $recentUsers = $canViewUsers
            ? User::with('roles')
                ->latest('id')
                ->take(5)
                ->get()
                ->map(static fn (User $user): array => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'roles' => $user->getRoleNames()->toArray(),
                    'created_at' => $user->created_at?->toISOString() ?? '',
                ])
            : collect();

        return Inertia::render('Admin/Dashboard', [
            'canViewUsers' => $canViewUsers,
            'canViewRoles' => $canViewRoles,
            'canCreateRoles' => $canCreateRoles,
            'stats' => [
                'total_users' => $totalUsers,
                'total_roles' => $totalRoles,
                'total_permissions' => $totalPermissions,
                'teachers_count' => $teachersCount,
                'students_count' => $studentsCount,
                'parents_count' => $parentsCount,
                'admins_count' => $adminsCount,
            ],
            'recentUsers' => $recentUsers,
        ]);
    }
}
