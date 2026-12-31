<?php

declare(strict_types=1);

use Inertia\Testing\AssertableInertia as Assert;
use Modules\Auth\Models\User;
use Modules\Role\Database\Seeders\RolesAndPermissionsSeeder;
use Modules\Role\Enums\RoleName;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

beforeEach(function (): void {
    $this->seed(RolesAndPermissionsSeeder::class);
});

test('unauthenticated users are redirected from admin dashboard to login', function (): void {
    $response = $this->get('/admin/dashboard');

    $response->assertRedirect('/login');
});

test('non-admin users are forbidden from viewing admin dashboard', function (): void {
    $student = User::factory()->create();
    $student->assignRole(RoleName::Student->value);

    $response = $this->actingAs($student)->get('/admin/dashboard');

    $response->assertForbidden();
});

test('admin users can access admin dashboard with statistics', function (): void {
    $this->withoutVite();

    $admin = User::factory()->create();
    $admin->assignRole(RoleName::Admin->value);

    $teacher = User::factory()->create();
    $teacher->assignRole(RoleName::Teacher->value);

    $student = User::factory()->create();
    $student->assignRole(RoleName::Student->value);

    $response = $this->actingAs($admin)->get('/admin/dashboard');

    $response->assertOk();
    $response->assertInertia(fn (Assert $page): Assert => $page
        ->component('Admin/Dashboard', false)
        ->has('stats')
        ->has('recentUsers')
        ->where('stats.admins_count', 1)
        ->where('stats.teachers_count', 1)
        ->where('stats.students_count', 1)
    );
});

test('an admin without user-view permission does not receive user details on the dashboard', function (): void {
    $admin = User::factory()->create(['email_verified_at' => now()]);
    $adminRole = Role::findByName(RoleName::Admin->value, 'web');
    $adminRole->syncPermissions(Permission::findOrCreate('roles.view-all', 'web'));
    $admin->assignRole($adminRole);
    User::factory()->create(['name' => 'Private User']);

    $this->withoutVite()
        ->actingAs($admin)
        ->get(route('admin.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->where('canViewUsers', false)
            ->where('canViewRoles', true)
            ->where('stats.total_users', 0)
            ->has('recentUsers', 0)
        );
});
