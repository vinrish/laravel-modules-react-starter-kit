<?php

declare(strict_types=1);

use Modules\Auth\Models\User;
use Modules\Role\Database\Seeders\RolesAndPermissionsSeeder;
use Modules\Role\Enums\RoleName;

beforeEach(function (): void {
    $this->seed(RolesAndPermissionsSeeder::class);
});

test('admin user is redirected to admin dashboard upon logging in', function (): void {
    $admin = User::factory()->create([
        'email' => 'admin@school.test',
        'password' => bcrypt('password123'),
    ]);
    $admin->assignRole(RoleName::Admin->value);

    $response = $this->post('/login', [
        'email' => 'admin@school.test',
        'password' => 'password123',
    ]);

    $this->assertAuthenticatedAs($admin);
    $response->assertRedirect('/admin/dashboard');
});

test('non-admin user is redirected to home upon logging in', function (): void {
    $student = User::factory()->create([
        'email' => 'student@school.test',
        'password' => bcrypt('password123'),
    ]);
    $student->assignRole(RoleName::Student->value);

    $response = $this->post('/login', [
        'email' => 'student@school.test',
        'password' => 'password123',
    ]);

    $this->assertAuthenticatedAs($student);
    $response->assertRedirect('/');
});

test('authenticated admin can visit the public home page', function (): void {
    $admin = User::factory()->create();
    $admin->assignRole(RoleName::Admin->value);

    $this->withoutVite();
    config(['inertia.ssr.enabled' => false]);
    $response = $this->actingAs($admin)->get('/');

    $response->assertOk();
});

test('authenticated non-admin visiting home route renders the landing page', function (): void {
    $student = User::factory()->create();
    $student->assignRole(RoleName::Student->value);

    $this->withoutVite();
    config(['inertia.ssr.enabled' => false]);
    $response = $this->actingAs($student)->get('/');

    $response->assertOk();
});
