<?php

declare(strict_types=1);

use Inertia\Testing\AssertableInertia;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\User as GoogleUser;
use Modules\Admin\Models\SystemSetting;
use Modules\Auth\Models\User;
use Modules\Role\Database\Seeders\RolesAndPermissionsSeeder;

it('renders the login page', function (): void {
    config([
        'services.google.client_id' => null,
        'services.google.client_secret' => null,
    ]);
    $this->withoutVite();

    $this->get(route('login'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page
            ->component('Auth/Login', false)
            ->where('settings.auth_layout', 'centered')
            ->where('canLoginWithGoogle', false)
        );
});

it('shows Google sign-in when an administrator enables it and credentials are configured', function (): void {
    config([
        'services.google.client_id' => 'google-client-id',
        'services.google.client_secret' => 'google-client-secret',
    ]);
    SystemSetting::set('google_login_enabled', true);
    $this->withoutVite();

    $this->get(route('login'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page
            ->where('canLoginWithGoogle', true)
        );
});

it('hides Google sign-in when OAuth credentials are missing', function (): void {
    config([
        'services.google.client_id' => null,
        'services.google.client_secret' => null,
    ]);
    SystemSetting::set('google_login_enabled', true);
    $this->withoutVite();

    $this->get(route('login'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page
            ->where('canLoginWithGoogle', false)
        );
});

it('renders the two-factor challenge and recovery preview pages', function (): void {
    $this->withoutVite();

    $this->get(route('two-factor.preview.challenge'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page
            ->component('Auth/TwoFactorChallenge', false)
        );

    $this->get(route('two-factor.preview.recovery'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page
            ->component('Auth/TwoFactorRecovery', false)
        );
});

it('shares a customized authentication layout with auth pages', function (): void {
    SystemSetting::set('auth_layout', 'minimal');

    $this->withoutVite();

    $this->get(route('login'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page
            ->where('settings.auth_layout', 'minimal')
        );
});

it('authenticates a user with valid credentials', function (): void {
    $user = User::factory()->create();

    $response = $this->post(route('login'), [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $response->assertRedirect(route('home', absolute: false));
    $this->assertAuthenticatedAs($user);
});

it('redirects guests to Google for authentication', function (): void {
    config([
        'services.google.client_id' => 'google-client-id',
        'services.google.client_secret' => 'google-client-secret',
    ]);
    SystemSetting::set('google_login_enabled', true);
    Socialite::fake('google');

    $this->get(route('auth.google.redirect'))
        ->assertRedirect('https://socialite.fake/google/authorize');
});

it('does not start Google authentication when an administrator has disabled it', function (): void {
    config([
        'services.google.client_id' => 'google-client-id',
        'services.google.client_secret' => 'google-client-secret',
    ]);
    Socialite::fake('google');
    $this->withoutVite();

    $this->get(route('login'))
        ->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page
            ->where('canLoginWithGoogle', false)
        );

    $this->get(route('auth.google.redirect'))
        ->assertRedirect(route('login', absolute: false));
});

it('does not authenticate through Google when an administrator has disabled it', function (): void {
    config([
        'services.google.client_id' => 'google-client-id',
        'services.google.client_secret' => 'google-client-secret',
    ]);
    $user = User::factory()->create(['email' => 'registered@example.com']);
    Socialite::fake('google', GoogleUser::fake([
        'email' => $user->email,
        'email_verified' => true,
    ]));

    $this->get(route('auth.google.callback'))
        ->assertRedirect(route('login', absolute: false));

    $this->assertGuest();
});

it('authenticates an existing user with a verified Google email', function (): void {
    config([
        'services.google.client_id' => 'google-client-id',
        'services.google.client_secret' => 'google-client-secret',
    ]);
    SystemSetting::set('google_login_enabled', true);
    $user = User::factory()->unverified()->create(['email' => 'registered@example.com']);
    Socialite::fake('google', GoogleUser::fake([
        'email' => $user->email,
        'email_verified' => true,
    ]));

    $this->get(route('auth.google.callback'))
        ->assertRedirect(route('home', absolute: false));

    $this->assertAuthenticatedAs($user);
    expect($user->fresh()->hasVerifiedEmail())->toBeTrue();
});

it('redirects an admin to the admin dashboard after Google authentication', function (): void {
    config([
        'services.google.client_id' => 'google-client-id',
        'services.google.client_secret' => 'google-client-secret',
    ]);
    SystemSetting::set('google_login_enabled', true);
    $this->seed(RolesAndPermissionsSeeder::class);
    $admin = User::factory()->admin()->create();
    Socialite::fake('google', GoogleUser::fake([
        'email' => $admin->email,
        'email_verified' => true,
    ]));

    $this->get(route('auth.google.callback'))
        ->assertRedirect(route('admin.dashboard', absolute: false));

    $this->assertAuthenticatedAs($admin);
});

it('does not create or authenticate a user for an unregistered Google email', function (): void {
    config([
        'services.google.client_id' => 'google-client-id',
        'services.google.client_secret' => 'google-client-secret',
    ]);
    SystemSetting::set('google_login_enabled', true);
    Socialite::fake('google', GoogleUser::fake([
        'email' => 'unregistered@example.com',
        'email_verified' => true,
    ]));

    $this->get(route('auth.google.callback'))
        ->assertRedirect(route('login', absolute: false));

    $this->assertGuest();
    $this->assertDatabaseMissing('users', ['email' => 'unregistered@example.com']);
});

it('rejects a Google account when Google has not verified its email', function (): void {
    config([
        'services.google.client_id' => 'google-client-id',
        'services.google.client_secret' => 'google-client-secret',
    ]);
    SystemSetting::set('google_login_enabled', true);
    $user = User::factory()->create(['email' => 'unverified@example.com']);
    Socialite::fake('google', GoogleUser::fake([
        'email' => $user->email,
        'email_verified' => false,
    ]));

    $this->get(route('auth.google.callback'))
        ->assertRedirect(route('login', absolute: false));

    $this->assertGuest();
});

it('does not authenticate an inactive user through Google', function (): void {
    config([
        'services.google.client_id' => 'google-client-id',
        'services.google.client_secret' => 'google-client-secret',
    ]);
    SystemSetting::set('google_login_enabled', true);
    $user = User::factory()->inactive()->create(['email' => 'inactive@example.com']);
    Socialite::fake('google', GoogleUser::fake([
        'email' => $user->email,
        'email_verified' => true,
    ]));

    $this->get(route('auth.google.callback'))
        ->assertRedirect(route('login', absolute: false));

    $this->assertGuest();
});

it('rejects invalid credentials', function (): void {
    $user = User::factory()->create();

    $this->post(route('login'), [
        'email' => $user->email,
        'password' => 'wrong-password',
    ])->assertSessionHasErrors('email');

    $this->assertGuest();
});

it('logs the user out', function (): void {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('logout'))
        ->assertRedirect(route('home'));

    $this->assertGuest();
});
