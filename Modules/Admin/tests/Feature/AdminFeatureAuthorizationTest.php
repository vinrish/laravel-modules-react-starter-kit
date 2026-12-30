<?php

declare(strict_types=1);

namespace Modules\Admin\Tests\Feature;

use Modules\Admin\Policies\DashboardPolicy;
use Modules\Admin\Policies\ModuleInstallerPolicy;
use Modules\Admin\Policies\SystemSettingPolicy;
use Modules\Admin\Policies\WebsitePolicy;
use Modules\Admin\Policies\WhitelistedIpPolicy;
use Modules\AuditTrails\Policies\AuditTrailPolicy;
use Modules\Auth\Models\User;
use Modules\LandingPage\Policies\LandingPagePolicy;
use Modules\Role\Enums\PermissionName;
use Modules\Role\Enums\RoleName;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

test('feature permissions allow access without the admin role', function (string $permission, string $routeName): void {
    $user = User::factory()->create(['email_verified_at' => now()]);
    $user->givePermissionTo(Permission::findOrCreate($permission, 'web'));

    $this->withoutVite()
        ->actingAs($user)
        ->get(route($routeName))
        ->assertOk();
})->with([
    'module installer' => ['modules.view', 'admin.modules.index'],
    'website landing page' => ['website.view', 'admin.website.index'],
    'system settings' => ['settings.view', 'admin.settings.index'],
    'activity log' => ['activity-logs.view-all', 'admin.audittrails.index'],
    'landing page module' => ['website.view', 'landingpage.index'],
]);

test('feature policies authorize only their matching permissions', function (callable $authorize, PermissionName $permissionName): void {
    $authorizedUser = User::factory()->create();
    $authorizedUser->givePermissionTo(Permission::findOrCreate($permissionName->value, 'web'));
    $unauthorizedUser = User::factory()->create();

    expect($authorize($authorizedUser))->toBeTrue()
        ->and($authorize($unauthorizedUser))->toBeFalse();
})->with([
    'view activity log list' => [fn (User $user): bool => (new AuditTrailPolicy)->viewAny($user), PermissionName::ViewAllActivityLogs],
    'view activity record' => [fn (User $user): bool => (new AuditTrailPolicy)->view($user), PermissionName::ViewActivityLog],
    'view module installer' => [fn (User $user): bool => (new ModuleInstallerPolicy)->viewAny($user), PermissionName::ViewModuleInstaller],
    'install module' => [fn (User $user): bool => (new ModuleInstallerPolicy)->install($user), PermissionName::InstallModule],
    'update module status' => [fn (User $user): bool => (new ModuleInstallerPolicy)->update($user), PermissionName::UpdateModule],
    'uninstall module' => [fn (User $user): bool => (new ModuleInstallerPolicy)->delete($user), PermissionName::DeleteModule],
    'view website' => [fn (User $user): bool => (new WebsitePolicy)->viewAny($user), PermissionName::ViewWebsite],
    'update website' => [fn (User $user): bool => (new WebsitePolicy)->update($user), PermissionName::UpdateWebsite],
    'upload website image' => [fn (User $user): bool => (new WebsitePolicy)->uploadImage($user), PermissionName::UploadWebsiteImage],
    'view system settings' => [fn (User $user): bool => (new SystemSettingPolicy)->viewAny($user), PermissionName::ViewSystemSettings],
    'update system settings' => [fn (User $user): bool => (new SystemSettingPolicy)->update($user), PermissionName::UpdateSystemSettings],
    'toggle global IP whitelist' => [fn (User $user): bool => (new SystemSettingPolicy)->toggleIpWhitelist($user), PermissionName::ToggleIpWhitelist],
    'create whitelisted IP' => [fn (User $user): bool => (new WhitelistedIpPolicy)->create($user), PermissionName::CreateWhitelistedIp],
    'update whitelisted IP' => [fn (User $user): bool => (new WhitelistedIpPolicy)->update($user), PermissionName::UpdateWhitelistedIp],
    'delete whitelisted IP' => [fn (User $user): bool => (new WhitelistedIpPolicy)->delete($user), PermissionName::DeleteWhitelistedIp],
    'toggle whitelisted IP' => [fn (User $user): bool => (new WhitelistedIpPolicy)->toggle($user), PermissionName::ToggleWhitelistedIp],
    'view landing page list' => [fn (User $user): bool => (new LandingPagePolicy)->viewAny($user), PermissionName::ViewWebsite],
    'view landing page' => [fn (User $user): bool => (new LandingPagePolicy)->view($user), PermissionName::ViewWebsite],
    'create landing page' => [fn (User $user): bool => (new LandingPagePolicy)->create($user), PermissionName::UpdateWebsite],
    'update landing page' => [fn (User $user): bool => (new LandingPagePolicy)->update($user), PermissionName::UpdateWebsite],
    'delete landing page' => [fn (User $user): bool => (new LandingPagePolicy)->delete($user), PermissionName::UpdateWebsite],
]);

test('a feature permission does not grant access to another feature', function (): void {
    $user = User::factory()->create(['email_verified_at' => now()]);
    $user->givePermissionTo(Permission::findOrCreate(PermissionName::ViewModuleInstaller->value, 'web'));

    $this->actingAs($user)
        ->get(route('admin.website.index'))
        ->assertForbidden();
});

test('only users with the admin role can view the dashboard', function (): void {
    $admin = User::factory()->create(['email_verified_at' => now()]);
    $admin->assignRole(Role::findOrCreate(RoleName::Admin->value, 'web'));
    $nonAdmin = User::factory()->create(['email_verified_at' => now()]);

    $this->withoutVite()
        ->actingAs($admin)
        ->get(route('admin.dashboard'))
        ->assertOk();

    $this->actingAs($nonAdmin)
        ->get(route('admin.dashboard'))
        ->assertForbidden();

    expect((new DashboardPolicy)->viewAny($admin))->toBeTrue()
        ->and((new DashboardPolicy)->viewAny($nonAdmin))->toBeFalse();
});
