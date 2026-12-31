<?php

declare(strict_types=1);

namespace Modules\Roles\Tests\Unit;

use Modules\Role\Database\Seeders\RolesAndPermissionsSeeder;
use Modules\Role\Enums\PermissionName;
use Modules\Role\Enums\RoleName;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

it('contains expected role names in enum', function (): void {
    $values = RoleName::values();

    expect($values)->toContain('admin', 'teacher', 'student', 'parent');
});

it('contains expected permission names in enum', function (): void {
    $values = PermissionName::values();

    expect($values)->toContain(
        'users.view-all',
        'users.view',
        'users.create',
        'users.edit',
        'users.update',
        'users.delete',
        'users.activate',
        'users.deactivate',
        'roles.view-all',
        'roles.view',
        'roles.create',
        'roles.edit',
        'roles.delete',
        'activity-logs.view-all',
        'activity-logs.view',
        'modules.view',
        'modules.install',
        'modules.update',
        'modules.delete',
        'website.view',
        'website.update',
        'website.images.upload',
        'settings.view',
        'settings.update',
        'settings.ips.create',
        'settings.ips.update',
        'settings.ips.delete',
        'settings.ips.toggle',
        'settings.ips.toggle-whitelist',
        'view reports',
        'manage assessments',
        'submit assessments',
        'view assessments',
        'view child progress'
    )->not->toContain('manage roles');
});

it('seeds default roles and permissions correctly', function (): void {
    $this->seed(RolesAndPermissionsSeeder::class);

    foreach (RoleName::values() as $role) {
        expect(Role::query()->where('name', $role)->exists())->toBeTrue();
    }

    foreach (PermissionName::values() as $permission) {
        expect(Permission::query()->where('name', $permission)->exists())->toBeTrue();
    }

    $adminRole = Role::findByName(RoleName::Admin->value, 'web');
    expect($adminRole->permissions)->toHaveSameSize(PermissionName::values());
});

it('adds feature permissions to an existing admin role through migration', function (): void {
    $adminRole = Role::findOrCreate(RoleName::Admin->value, 'web');
    $migration = require base_path('Modules/UserManagement/database/migrations/2026_12_29_123412_add_feature_permissions.php');
    $migration->up();

    $adminRole->refresh();

    foreach ([
        PermissionName::ViewAllActivityLogs,
        PermissionName::ViewActivityLog,
        PermissionName::ViewModuleInstaller,
        PermissionName::InstallModule,
        PermissionName::UpdateModule,
        PermissionName::DeleteModule,
        PermissionName::ViewWebsite,
        PermissionName::UpdateWebsite,
        PermissionName::UploadWebsiteImage,
        PermissionName::ViewSystemSettings,
        PermissionName::UpdateSystemSettings,
        PermissionName::CreateWhitelistedIp,
        PermissionName::UpdateWhitelistedIp,
        PermissionName::DeleteWhitelistedIp,
        PermissionName::ToggleWhitelistedIp,
        PermissionName::ToggleIpWhitelist,
    ] as $permissionName) {
        expect($adminRole->hasPermissionTo($permissionName->value))->toBeTrue();
    }
});
