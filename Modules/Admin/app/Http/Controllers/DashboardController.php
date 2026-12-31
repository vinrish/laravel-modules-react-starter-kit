<?php

declare(strict_types=1);

namespace Modules\Admin\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;
use Modules\Admin\Http\Requests\IndexDashboardRequest;
use Modules\Auth\Models\User;
use Modules\Role\Enums\PermissionName;
use Modules\UserManagement\Services\UserService;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

final readonly class DashboardController
{
    /**
     * Display the admin dashboard.
     */
    public function index(IndexDashboardRequest $request, UserService $userService): Response
    {
        $canViewUsers = $request->user()?->can('viewAny', User::class) ?? false;
        $canViewRoles = $request->user()?->can(PermissionName::ViewAllRoles->value) ?? false;
        $canCreateRoles = $request->user()?->can(PermissionName::CreateRole->value) ?? false;

        $userStats = $canViewUsers ? $userService->getUserStats() : [];
        $recentUsers = $canViewUsers ? $userService->getRecentUsers() : [];
        $totalRoles = $canViewRoles ? Role::query()->count() : 0;
        $totalPermissions = $canViewRoles ? Permission::query()->count() : 0;

        return Inertia::render('Admin/Dashboard', [
            'canViewUsers' => $canViewUsers,
            'canViewRoles' => $canViewRoles,
            'canCreateRoles' => $canCreateRoles,
            'stats' => [
                'total_users' => $userStats['total_users'] ?? 0,
                'total_roles' => $totalRoles,
                'total_permissions' => $totalPermissions,
                'teachers_count' => $userStats['teachers_count'] ?? 0,
                'students_count' => $userStats['students_count'] ?? 0,
                'parents_count' => $userStats['parents_count'] ?? 0,
                'admins_count' => $userStats['admins_count'] ?? 0,
            ],
            'recentUsers' => $recentUsers,
        ]);
    }
}
