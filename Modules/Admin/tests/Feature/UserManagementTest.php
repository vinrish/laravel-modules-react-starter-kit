<?php

declare(strict_types=1);

namespace Modules\Admin\Tests\Feature;

use Inertia\Testing\AssertableInertia as Assert;
use Modules\Admin\Policies\UserPolicy;
use Modules\Auth\Models\User;
use Modules\Role\Database\Seeders\RolesAndPermissionsSeeder;
use Modules\Role\Enums\PermissionName;
use Modules\Role\Enums\RoleName;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

beforeEach(function (): void {
    $this->seed(RolesAndPermissionsSeeder::class);
    $this->admin = User::factory()->create(['email_verified_at' => now()]);
    $this->admin->assignRole(RoleName::Admin->value);
});

test('user policy grants each action only through its matching permission', function (string $ability, PermissionName $permissionName): void {
    $actor = User::factory()->create();
    $target = User::factory()->create();
    $actor->givePermissionTo(Permission::findOrCreate($permissionName->value, 'web'));
    $policy = new UserPolicy;

    $result = in_array($ability, ['viewAny', 'create'], true)
        ? $policy->{$ability}($actor)
        : $policy->{$ability}($actor, $target);

    expect($result)->toBeTrue();
})->with([
    'view all users' => ['viewAny', PermissionName::ViewAllUsers],
    'view a user' => ['view', PermissionName::ViewUser],
    'create a user' => ['create', PermissionName::CreateUser],
    'edit a user' => ['edit', PermissionName::EditUser],
    'update a user' => ['update', PermissionName::UpdateUser],
    'delete a user' => ['delete', PermissionName::DeleteUser],
    'activate a user' => ['activate', PermissionName::ActivateUser],
    'deactivate a user' => ['deactivate', PermissionName::DeactivateUser],
]);

test('user policy denies every action when the matching permission is missing', function (string $ability): void {
    $actor = User::factory()->create();
    $target = User::factory()->create();
    $policy = new UserPolicy;

    $result = in_array($ability, ['viewAny', 'create'], true)
        ? $policy->{$ability}($actor)
        : $policy->{$ability}($actor, $target);

    expect($result)->toBeFalse();
})->with([
    'view all users' => 'viewAny',
    'view a user' => 'view',
    'create a user' => 'create',
    'edit a user' => 'edit',
    'update a user' => 'update',
    'delete a user' => 'delete',
    'activate a user' => 'activate',
    'deactivate a user' => 'deactivate',
]);

test('unauthenticated users are redirected from user management to login', function (): void {
    $response = $this->get('/admin/users');

    $response->assertRedirect('/login');
});

test('non-admin users are forbidden from user management', function (): void {
    $student = User::factory()->create();
    $student->assignRole(RoleName::Student->value);

    $response = $this->actingAs($student)->get('/admin/users');

    $response->assertForbidden();
});

test('a user with the view-all-users permission can list users without the admin role', function (): void {
    $teacher = User::factory()->create(['email_verified_at' => now()]);
    $teacher->assignRole(RoleName::Teacher->value);
    Role::findByName(RoleName::Teacher->value, 'web')
        ->givePermissionTo(Permission::findOrCreate('users.view-all', 'web'));

    $this->withoutVite()
        ->actingAs($teacher)
        ->get(route('admin.users.index'))
        ->assertOk();
});

test('a user with only the view-user permission can view a user without the admin role', function (): void {
    $teacher = User::factory()->create(['email_verified_at' => now()]);
    $target = User::factory()->create();
    $teacher->assignRole(RoleName::Teacher->value);
    Role::findByName(RoleName::Teacher->value, 'web')
        ->givePermissionTo(Permission::findOrCreate('users.view', 'web'));

    $this->withoutVite()
        ->actingAs($teacher)
        ->get(route('admin.users.show', $target))
        ->assertOk();
});

test('a user with only the create-user permission can create users without the admin role', function (): void {
    $teacher = User::factory()->create(['email_verified_at' => now()]);
    $teacher->assignRole(RoleName::Teacher->value);
    Role::findByName(RoleName::Teacher->value, 'web')
        ->givePermissionTo(Permission::findOrCreate('users.create', 'web'));

    $this->actingAs($teacher)
        ->post(route('admin.users.store'), [
            'name' => 'New Teacher',
            'email' => 'new.teacher@school.test',
            'password' => 'Password123!',
            'password_confirmation' => 'Password123!',
        ])
        ->assertRedirect(route('admin.users.index'));

    $createdUser = User::query()->where('email', 'new.teacher@school.test')->firstOrFail();

    expect($createdUser->is_active)->toBeTrue()
        ->and($createdUser->roles)->toBeEmpty();
});

test('a user without role management permission cannot assign roles while creating a user', function (): void {
    $teacher = User::factory()->create(['email_verified_at' => now()]);
    $teacher->assignRole(RoleName::Teacher->value);
    Role::findByName(RoleName::Teacher->value, 'web')
        ->givePermissionTo(Permission::findOrCreate('users.create', 'web'));

    $this->actingAs($teacher)
        ->post(route('admin.users.store'), [
            'name' => 'Privileged User',
            'email' => 'privileged.user@school.test',
            'password' => 'Password123!',
            'password_confirmation' => 'Password123!',
            'roles' => [RoleName::Admin->value],
        ])
        ->assertForbidden();

    expect(User::query()->where('email', 'privileged.user@school.test')->exists())->toBeFalse();
});

test('a user without activation permission cannot set a new user active explicitly', function (): void {
    $teacher = User::factory()->create(['email_verified_at' => now()]);
    $teacher->assignRole(RoleName::Teacher->value);
    Role::findByName(RoleName::Teacher->value, 'web')
        ->givePermissionTo(Permission::findOrCreate('users.create', 'web'));

    $this->actingAs($teacher)
        ->post(route('admin.users.store'), [
            'name' => 'Explicitly Active User',
            'email' => 'explicit.active@school.test',
            'password' => 'Password123!',
            'password_confirmation' => 'Password123!',
            'is_active' => true,
        ])
        ->assertForbidden();
});

test('a user without the view-all-users permission cannot list users even with another user permission', function (): void {
    $teacher = User::factory()->create(['email_verified_at' => now()]);
    $teacher->assignRole(RoleName::Teacher->value);
    Role::findByName(RoleName::Teacher->value, 'web')
        ->givePermissionTo(Permission::findOrCreate('users.view', 'web'));

    $this->actingAs($teacher)
        ->get(route('admin.users.index'))
        ->assertForbidden();
});

test('a user with only the edit-user permission can view the edit form without the admin role', function (): void {
    $teacher = User::factory()->create(['email_verified_at' => now()]);
    $target = User::factory()->create();
    $teacher->assignRole(RoleName::Teacher->value);
    Role::findByName(RoleName::Teacher->value, 'web')
        ->givePermissionTo(Permission::findOrCreate('users.edit', 'web'));

    $this->withoutVite()
        ->actingAs($teacher)
        ->get(route('admin.users.edit', $target))
        ->assertOk();
});

test('a user with only the update-user permission can update users without the admin role', function (): void {
    $teacher = User::factory()->create(['email_verified_at' => now()]);
    $target = User::factory()->create(['name' => 'Original Name']);
    $teacher->assignRole(RoleName::Teacher->value);
    Role::findByName(RoleName::Teacher->value, 'web')
        ->givePermissionTo(Permission::findOrCreate('users.update', 'web'));

    $this->actingAs($teacher)
        ->put(route('admin.users.update', $target), [
            'name' => 'Updated Name',
            'email' => 'updated.user@school.test',
        ])
        ->assertRedirect(route('admin.users.index'));

    expect($target->refresh()->name)->toBe('Updated Name');
});

test('a user with update permission but no role permission preserves assigned roles and status', function (): void {
    $teacher = User::factory()->create(['email_verified_at' => now()]);
    $target = User::factory()->inactive()->create(['name' => 'Original Name']);
    $target->assignRole(RoleName::Student->value);
    $teacher->assignRole(RoleName::Teacher->value);
    Role::findByName(RoleName::Teacher->value, 'web')
        ->givePermissionTo(Permission::findOrCreate('users.update', 'web'));

    $this->actingAs($teacher)
        ->put(route('admin.users.update', $target), [
            'name' => 'Updated Name',
            'email' => 'updated.user@school.test',
        ])
        ->assertRedirect(route('admin.users.index'));

    expect($target->refresh()->name)->toBe('Updated Name')
        ->and($target->is_active)->toBeFalse()
        ->and($target->getRoleNames()->all())->toBe([RoleName::Student->value]);
});

test('a user without role management permission cannot change roles while updating a user', function (): void {
    $teacher = User::factory()->create(['email_verified_at' => now()]);
    $target = User::factory()->create();
    $target->assignRole(RoleName::Student->value);
    $teacher->assignRole(RoleName::Teacher->value);
    Role::findByName(RoleName::Teacher->value, 'web')
        ->givePermissionTo(Permission::findOrCreate('users.update', 'web'));

    $this->actingAs($teacher)
        ->put(route('admin.users.update', $target), [
            'name' => 'Changed Name',
            'email' => $target->email,
            'roles' => [],
        ])
        ->assertForbidden();

    expect($target->refresh()->name)->not->toBe('Changed Name')
        ->and($target->getRoleNames()->all())->toBe([RoleName::Student->value]);
});

test('a user without deactivation permission cannot deactivate users through the update endpoint', function (): void {
    $teacher = User::factory()->create(['email_verified_at' => now()]);
    $target = User::factory()->create(['is_active' => true]);
    $teacher->assignRole(RoleName::Teacher->value);
    Role::findByName(RoleName::Teacher->value, 'web')
        ->givePermissionTo(Permission::findOrCreate('users.update', 'web'));

    $this->actingAs($teacher)
        ->put(route('admin.users.update', $target), [
            'name' => $target->name,
            'email' => $target->email,
            'is_active' => false,
        ])
        ->assertForbidden();

    expect($target->refresh()->is_active)->toBeTrue();
});

test('a user with only the delete-user permission can delete users without the admin role', function (): void {
    $teacher = User::factory()->create(['email_verified_at' => now()]);
    $target = User::factory()->create();
    $teacher->assignRole(RoleName::Teacher->value);
    Role::findByName(RoleName::Teacher->value, 'web')
        ->givePermissionTo(Permission::findOrCreate('users.delete', 'web'));

    $this->actingAs($teacher)
        ->delete(route('admin.users.destroy', $target))
        ->assertRedirect(route('admin.users.index'));

    expect(User::query()->whereKey($target->id)->exists())->toBeFalse();
});

test('a user with only the activate-user permission can activate users without the admin role', function (): void {
    $teacher = User::factory()->create(['email_verified_at' => now()]);
    $target = User::factory()->inactive()->create();
    $teacher->assignRole(RoleName::Teacher->value);
    Role::findByName(RoleName::Teacher->value, 'web')
        ->givePermissionTo(Permission::findOrCreate('users.activate', 'web'));

    $this->actingAs($teacher)
        ->patch(route('admin.users.activate', $target))
        ->assertRedirect();

    expect($target->refresh()->is_active)->toBeTrue();
});

test('a user with only the deactivate-user permission can deactivate users without the admin role', function (): void {
    $teacher = User::factory()->create(['email_verified_at' => now()]);
    $target = User::factory()->create(['is_active' => true]);
    $teacher->assignRole(RoleName::Teacher->value);
    Role::findByName(RoleName::Teacher->value, 'web')
        ->givePermissionTo(Permission::findOrCreate('users.deactivate', 'web'));

    $this->actingAs($teacher)
        ->patch(route('admin.users.deactivate', $target))
        ->assertRedirect();

    expect($target->refresh()->is_active)->toBeFalse();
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

test('visiting /users redirects authenticated admin to /admin/users', function (): void {
    $response = $this->actingAs($this->admin)->get('/users');

    $response->assertRedirect(route('admin.users.index'));
});

test('admin can view user index with statistics and filters', function (): void {
    $this->withoutVite();

    $teacher = User::factory()->create(['name' => 'Alice Teacher']);
    $teacher->assignRole(RoleName::Teacher->value);

    $student = User::factory()->inactive()->create(['name' => 'Bob Student']);
    $student->assignRole(RoleName::Student->value);

    $response = $this->actingAs($this->admin)->get(route('admin.users.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page): Assert => $page
        ->component('Admin/Users/Index', false)
        ->has('users.data')
        ->has('stats')
        ->has('roles')
        ->has('filters')
        ->where('stats.total_users', 3)
        ->where('stats.active_users', 2)
        ->where('stats.inactive_users', 1)
        ->where('stats.admins_count', 1)
        ->where('stats.teachers_count', 1)
        ->where('stats.students_count', 1)
    );
});

test('admin can filter users by search keyword, role, and active status', function (): void {
    $this->withoutVite();

    $teacher = User::factory()->create(['name' => 'Alice Teacher', 'email' => 'alice@school.com']);
    $teacher->assignRole(RoleName::Teacher->value);

    $inactiveTeacher = User::factory()->inactive()->create(['name' => 'Inactive Teacher', 'email' => 'inactive@school.com']);
    $inactiveTeacher->assignRole(RoleName::Teacher->value);

    $student = User::factory()->create(['name' => 'Bob Student', 'email' => 'bob@school.com']);
    $student->assignRole(RoleName::Student->value);

    // Search filter
    $searchResponse = $this->actingAs($this->admin)->get(route('admin.users.index', ['search' => 'Alice']));
    $searchResponse->assertOk();
    $searchResponse->assertInertia(fn (Assert $page): Assert => $page
        ->where('users.total', 1)
        ->where('users.data.0.name', 'Alice Teacher')
    );

    // Role filter
    $roleResponse = $this->actingAs($this->admin)->get(route('admin.users.index', ['role' => RoleName::Teacher->value]));
    $roleResponse->assertOk();
    $roleResponse->assertInertia(fn (Assert $page): Assert => $page
        ->where('users.total', 2)
    );

    // Status filter
    $statusResponse = $this->actingAs($this->admin)->get(route('admin.users.index', ['status' => 'inactive']));
    $statusResponse->assertOk();
    $statusResponse->assertInertia(fn (Assert $page): Assert => $page
        ->where('users.total', 1)
        ->where('users.data.0.email', 'inactive@school.com')
    );
});

test('admin can view user creation form', function (): void {
    $this->withoutVite();

    $response = $this->actingAs($this->admin)->get(route('admin.users.create'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page): Assert => $page
        ->component('Admin/Users/Create', false)
        ->has('roles')
    );
});

test('admin can create a new active user with roles', function (): void {
    $response = $this->actingAs($this->admin)->post(route('admin.users.store'), [
        'name' => 'John Instructor',
        'email' => 'john.instructor@school.test',
        'password' => 'Password123!',
        'password_confirmation' => 'Password123!',
        'roles' => [RoleName::Teacher->value],
        'is_active' => true,
    ]);

    $response->assertRedirect(route('admin.users.index'));
    $response->assertSessionHas('success', 'User created successfully.');

    $user = User::query()->where('email', 'john.instructor@school.test')->first();
    expect($user)->not->toBeNull()
        ->and($user->name)->toBe('John Instructor')
        ->and($user->is_active)->toBeTrue()
        ->and($user->hasRole(RoleName::Teacher->value))->toBeTrue();
});

test('user creation validates unique email and required fields', function (): void {
    $response = $this->actingAs($this->admin)->post(route('admin.users.store'), [
        'name' => '',
        'email' => $this->admin->email,
        'password' => 'short',
        'password_confirmation' => 'mismatch',
    ]);

    $response->assertSessionHasErrors(['name', 'email', 'password']);
});

test('admin can view user details', function (): void {
    $this->withoutVite();

    $teacher = User::factory()->create(['name' => 'Jane Instructor']);
    $teacher->assignRole(RoleName::Teacher->value);

    $response = $this->actingAs($this->admin)->get(route('admin.users.show', $teacher));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page): Assert => $page
        ->component('Admin/Users/Show', false)
        ->has('user')
        ->where('user.name', 'Jane Instructor')
        ->has('user.roles')
    );
});

test('admin can view user edit form', function (): void {
    $this->withoutVite();

    $student = User::factory()->create();
    $student->assignRole(RoleName::Student->value);

    $response = $this->actingAs($this->admin)->get(route('admin.users.edit', $student));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page): Assert => $page
        ->component('Admin/Users/Edit', false)
        ->has('user')
        ->has('roles')
    );
});

test('updating a user role requires the role edit permission', function (): void {
    $operator = User::factory()->create(['email_verified_at' => now()]);
    $operator->givePermissionTo(Permission::findOrCreate('users.update', 'web'));
    $target = User::factory()->create();
    $target->assignRole(RoleName::Student->value);
    $payload = [
        'name' => $target->name,
        'email' => $target->email,
        'roles' => [RoleName::Teacher->value],
    ];

    $this->actingAs($operator)
        ->put(route('admin.users.update', $target), $payload)
        ->assertForbidden();

    $operator->givePermissionTo(Permission::findOrCreate('roles.edit', 'web'));

    $this->actingAs($operator)
        ->put(route('admin.users.update', $target), $payload)
        ->assertRedirect(route('admin.users.index'));

    expect($target->refresh()->hasRole(RoleName::Teacher->value))->toBeTrue();
});

test('admin can update user details and roles', function (): void {
    $teacher = User::factory()->create(['name' => 'Original Name']);
    $teacher->assignRole(RoleName::Teacher->value);

    $response = $this->actingAs($this->admin)->put(route('admin.users.update', $teacher), [
        'name' => 'Updated Teacher Name',
        'email' => 'updated.teacher@school.test',
        'roles' => [RoleName::Teacher->value, RoleName::Admin->value],
        'is_active' => true,
    ]);

    $response->assertRedirect(route('admin.users.index'));
    $response->assertSessionHas('success', 'User updated successfully.');

    $teacher->refresh();
    expect($teacher->name)->toBe('Updated Teacher Name')
        ->and($teacher->email)->toBe('updated.teacher@school.test')
        ->and($teacher->hasRole(RoleName::Teacher->value))->toBeTrue()
        ->and($teacher->hasRole(RoleName::Admin->value))->toBeTrue();
});

test('admin can activate an inactive user', function (): void {
    $inactiveUser = User::factory()->inactive()->create();
    expect($inactiveUser->is_active)->toBeFalse();

    $response = $this->actingAs($this->admin)->patch(route('admin.users.activate', $inactiveUser));

    $response->assertRedirect();
    $response->assertSessionHas('success', 'User activated successfully.');

    $inactiveUser->refresh();
    expect($inactiveUser->is_active)->toBeTrue();
});

test('admin can deactivate an active user', function (): void {
    $activeUser = User::factory()->create(['is_active' => true]);
    expect($activeUser->is_active)->toBeTrue();

    $response = $this->actingAs($this->admin)->patch(route('admin.users.deactivate', $activeUser));

    $response->assertRedirect();
    $response->assertSessionHas('success', 'User deactivated successfully.');

    $activeUser->refresh();
    expect($activeUser->is_active)->toBeFalse();
});

test('admin cannot deactivate their own account', function (): void {
    $response = $this->actingAs($this->admin)->patch(route('admin.users.deactivate', $this->admin));

    $response->assertRedirect();
    $response->assertSessionHas('error', 'You cannot deactivate your own account.');

    $this->admin->refresh();
    expect($this->admin->is_active)->toBeTrue();
});

test('admin can delete a user', function (): void {
    $targetUser = User::factory()->create();

    $response = $this->actingAs($this->admin)->delete(route('admin.users.destroy', $targetUser));

    $response->assertRedirect(route('admin.users.index'));
    $response->assertSessionHas('success', 'User deleted successfully.');

    expect(User::query()->find($targetUser->id))->toBeNull();
});

test('admin cannot delete their own account', function (): void {
    $response = $this->actingAs($this->admin)->delete(route('admin.users.destroy', $this->admin));

    $response->assertRedirect();
    $response->assertSessionHas('error', 'You cannot delete your own account.');

    expect(User::query()->find($this->admin->id))->not->toBeNull();
});
