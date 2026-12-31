<?php

declare(strict_types=1);

namespace Modules\Roles\Tests\Feature;

use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia;
use Modules\Auth\Models\User;
use Modules\Role\Database\Seeders\RolesAndPermissionsSeeder;
use Modules\Role\Enums\PermissionName;
use Modules\Role\Enums\RoleName;
use Modules\Role\Policies\RolePolicy;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

beforeEach(function (): void {
    $this->seed(RolesAndPermissionsSeeder::class);
    $this->user = User::factory()->create(['email_verified_at' => now()]);
    $this->user->assignRole(RoleName::Admin->value);
});

it('allows viewing all roles with only the view-all permission', function (): void {
    $teacher = User::factory()->create(['email_verified_at' => now()]);
    $teacher->assignRole(RoleName::Teacher->value);
    Role::findByName(RoleName::Teacher->value, 'web')
        ->givePermissionTo(Permission::findOrCreate('roles.view-all', 'web'));

    $this->withoutVite()
        ->actingAs($teacher)
        ->get(route('roles.index'))
        ->assertOk();

    $this->actingAs($teacher)
        ->get(route('roles.show', Role::findByName(RoleName::Teacher->value, 'web')))
        ->assertForbidden();
});

it('forbids users without role-view permissions from accessing role management', function (): void {
    $teacher = User::factory()->create(['email_verified_at' => now()]);
    $teacher->assignRole(RoleName::Teacher->value);

    $this->actingAs($teacher)
        ->get(route('roles.index'))
        ->assertForbidden();
});

it('allows viewing one role with only the view permission', function (): void {
    $teacher = User::factory()->create(['email_verified_at' => now()]);
    $teacher->givePermissionTo(Permission::findOrCreate('roles.view', 'web'));
    $role = Role::findByName(RoleName::Teacher->value, 'web');

    $this->withoutVite()
        ->actingAs($teacher)
        ->get(route('roles.show', $role))
        ->assertOk();

    $this->actingAs($teacher)
        ->get(route('roles.index'))
        ->assertForbidden();
});

it('authorizes each role policy ability using its matching permission', function (): void {
    $policy = new RolePolicy;
    $role = Role::findByName(RoleName::Teacher->value, 'web');
    $permissionsByAbility = [
        'viewAny' => ['roles.view-all', []],
        'view' => ['roles.view', [$role]],
        'create' => ['roles.create', []],
        'update' => ['roles.edit', [$role]],
        'delete' => ['roles.delete', [$role]],
    ];

    foreach ($permissionsByAbility as $grantedAbility => [$permissionName]) {
        $user = User::factory()->create();
        $user->givePermissionTo(Permission::findOrCreate($permissionName, 'web'));

        foreach ($permissionsByAbility as $ability => [, $arguments]) {
            expect($policy->{$ability}($user, ...$arguments))
                ->toBe($ability === $grantedAbility);
        }
    }
});

it('migrates legacy manage-roles assignments to every role action permission', function (): void {
    $legacyPermission = Permission::findOrCreate('manage roles', 'web');
    $teacherRole = Role::findByName(RoleName::Teacher->value, 'web');
    $teacherRole->syncPermissions($legacyPermission);
    $user = User::factory()->create();
    $user->givePermissionTo($legacyPermission);

    $migration = require base_path(
        'Modules/UserManagement/database/migrations/2026_12_29_120420_migrate_role_permissions_to_crud_actions.php',
    );
    $migration->up();

    $teacherRole->refresh();

    expect(Permission::query()->where('name', 'manage roles')->exists())->toBeFalse();

    foreach (['roles.view-all', 'roles.view', 'roles.create', 'roles.edit', 'roles.delete'] as $permissionName) {
        expect($teacherRole->hasPermissionTo($permissionName))->toBeTrue()
            ->and($user->fresh()->hasPermissionTo($permissionName))->toBeTrue();
    }
});

it('migrates legacy manage-users grants to every granular user permission', function (): void {
    $legacyPermission = Permission::findOrCreate('manage users', 'web');
    $teacherRole = Role::findByName(RoleName::Teacher->value, 'web');
    $teacherRole->syncPermissions($legacyPermission);
    $user = User::factory()->create();
    $user->givePermissionTo($legacyPermission);

    $migration = require base_path(
        'Modules/UserManagement/database/migrations/2026_12_29_113342_migrate_user_permissions_to_granular_actions.php',
    );
    $migration->up();

    $teacherRole->refresh();

    expect(Permission::query()->where('name', 'manage users')->exists())->toBeFalse();

    foreach (PermissionName::cases() as $permissionName) {
        if (! str_starts_with($permissionName->value, 'users.')) {
            continue;
        }

        expect($teacherRole->hasPermissionTo($permissionName->value))->toBeTrue()
            ->and($user->fresh()->hasPermissionTo($permissionName->value))->toBeTrue();
    }
});

it('creates every current permission when permission rows are missing', function (): void {
    $nonUserPermissions = array_values(array_filter(
        PermissionName::values(),
        static fn (string $permission): bool => ! str_starts_with($permission, 'users.'),
    ));
    $permissionIds = Permission::query()->whereIn('name', $nonUserPermissions)->pluck('id');

    DB::table('role_has_permissions')->whereIn('permission_id', $permissionIds)->delete();
    DB::table('model_has_permissions')->whereIn('permission_id', $permissionIds)->delete();
    Permission::query()->whereIn('name', $nonUserPermissions)->delete();

    $migration = require base_path(
        'Modules/UserManagement/database/migrations/2026_12_29_115526_ensure_all_current_permissions_exist.php',
    );
    $migration->up();
    $roleMigration = require base_path(
        'Modules/UserManagement/database/migrations/2026_12_29_120420_migrate_role_permissions_to_crud_actions.php',
    );
    $roleMigration->up();
    $roleMigration->up();
    $featurePermissionMigration = require base_path(
        'Modules/UserManagement/database/migrations/2026_12_29_123412_add_feature_permissions.php',
    );
    $featurePermissionMigration->up();

    expect(Permission::query()->whereIn('name', $nonUserPermissions)->count())
        ->toBe(count($nonUserPermissions));
});

it('renders the roles index page with permission counts instead of permission details', function (): void {
    $this->withoutVite();

    $this->actingAs($this->user)
        ->get(route('roles.index'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page
            ->component('Role/Index', false)
            ->has('roles', fn (AssertableInertia $roles): AssertableInertia => $roles
                ->where('0.name', RoleName::Admin->value)
                ->where('0.permissions_count', Permission::query()->count())
                ->missing('0.permissions')
                ->etc()
            )
            ->missing('permissions')
        );
});

it('renders the create role page', function (): void {
    $this->withoutVite();

    $this->actingAs($this->user)
        ->get(route('roles.create'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page
            ->component('Role/Create', false)
            ->has('permissions')
        );
});

it('creates a role with only the create permission', function (): void {
    $creator = User::factory()->create(['email_verified_at' => now()]);
    $creator->givePermissionTo(Permission::findOrCreate('roles.create', 'web'));

    $this->actingAs($creator)
        ->post(route('roles.store'), [
            'name' => 'role_creator_test',
            'guard_name' => 'web',
            'permissions' => [],
        ])
        ->assertRedirect(route('roles.create'));

    $this->assertDatabaseHas('roles', [
        'name' => 'role_creator_test',
        'guard_name' => 'web',
    ]);
});

it('creates a new role with assigned permissions', function (): void {
    $response = $this->actingAs($this->user)->post(route('roles.store'), [
        'name' => 'editor',
        'guard_name' => 'web',
        'permissions' => [
            PermissionName::ViewReports->value,
            PermissionName::ViewAssessments->value,
        ],
    ]);

    $response->assertRedirect(route('roles.index'));
    $response->assertSessionHas('success');

    $role = Role::findByName('editor', 'web');
    expect($role)->not->toBeNull()
        ->and($role->hasPermissionTo(PermissionName::ViewReports->value))->toBeTrue()
        ->and($role->hasPermissionTo(PermissionName::ViewAssessments->value))->toBeTrue();
});

it('validates unique role name on creation', function (): void {
    $this->actingAs($this->user)
        ->post(route('roles.store'), [
            'name' => RoleName::Admin->value,
            'permissions' => [],
        ])
        ->assertSessionHasErrors('name');
});

it('renders the show role page', function (): void {
    $this->withoutVite();
    $role = Role::findByName(RoleName::Teacher->value, 'web');

    $this->actingAs($this->user)
        ->get(route('roles.show', $role))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page
            ->component('Role/Show', false)
            ->has('role')
        );
});

it('renders the edit role page', function (): void {
    $this->withoutVite();
    $role = Role::findByName(RoleName::Teacher->value, 'web');

    $this->actingAs($this->user)
        ->get(route('roles.edit', $role))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page
            ->component('Role/Edit', false)
            ->has('role')
            ->has('permissions')
        );
});

it('updates role and synchronizes permissions', function (): void {
    $role = Role::create(['name' => 'librarian', 'guard_name' => 'web']);

    $response = $this->actingAs($this->user)->put(route('roles.update', $role), [
        'name' => 'senior librarian',
        'guard_name' => 'web',
        'permissions' => [PermissionName::ViewReports->value],
    ]);

    $response->assertRedirect(route('roles.index'));

    $role->refresh();

    expect($role->name)->toBe('senior librarian')
        ->and($role->hasPermissionTo(PermissionName::ViewReports->value))->toBeTrue();
});

it('updates a role with only the edit permission', function (): void {
    $editor = User::factory()->create(['email_verified_at' => now()]);
    $editor->givePermissionTo(Permission::findOrCreate('roles.edit', 'web'));
    $role = Role::create(['name' => 'editable_role', 'guard_name' => 'web']);

    $this->actingAs($editor)
        ->put(route('roles.update', $role), [
            'name' => 'edited_role',
            'guard_name' => 'web',
            'permissions' => [],
        ])
        ->assertRedirect(route('roles.edit', $role));

    expect($role->refresh()->name)->toBe('edited_role');
});

it('deletes a role', function (): void {
    $role = Role::create(['name' => 'temporary_role', 'guard_name' => 'web']);

    $response = $this->actingAs($this->user)->delete(route('roles.destroy', $role));

    $response->assertRedirect(route('roles.index'));

    expect(Role::query()->where('name', 'temporary_role')->exists())->toBeFalse();
});

it('deletes a role with only the delete permission', function (): void {
    $deleter = User::factory()->create(['email_verified_at' => now()]);
    $deleter->givePermissionTo(Permission::findOrCreate('roles.delete', 'web'));
    $role = Role::create(['name' => 'deletable_role', 'guard_name' => 'web']);

    $this->actingAs($deleter)
        ->delete(route('roles.destroy', $role))
        ->assertRedirect(route('home'));

    $this->assertDatabaseMissing('roles', ['id' => $role->id]);
});

it('renders the permissions index page', function (): void {
    $this->withoutVite();

    $this->actingAs($this->user)
        ->get(route('permissions.index'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page
            ->component('Role/Permissions/Index', false)
            ->has('permissions')
        );
});
