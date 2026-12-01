<?php

declare(strict_types=1);

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia;
use Modules\Auth\Models\User;

beforeEach(function (): void {
    Storage::fake('public');
});

it('renders the profile page for authenticated users', function (): void {
    $this->withoutVite();

    $user = User::factory()->create();

    // Insert a dummy session record in sessions table
    DB::table('sessions')->insert([
        'id' => 'session-123',
        'user_id' => $user->id,
        'ip_address' => '127.0.0.1',
        'user_agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'payload' => 'dummy',
        'last_activity' => now()->timestamp,
    ]);

    $this->actingAs($user)
        ->get(route('profile.edit'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page
            ->component('Auth/Profile/Index', false)
            ->has('sessions', 1)
            ->where('sessions.0.ip_address', '127.0.0.1')
            ->where('sessions.0.agent.platform', 'Windows')
            ->where('sessions.0.agent.browser', 'Google Chrome')
        );
});

it('redirects unauthenticated users visiting profile to login', function (): void {
    $this->get(route('profile.edit'))
        ->assertRedirect(route('login'));
});

it('updates user profile information with valid data', function (): void {
    $user = User::factory()->create([
        'name' => 'Original Name',
        'email' => 'original@example.com',
    ]);

    $response = $this->actingAs($user)
        ->patch(route('profile.update'), [
            'name' => 'Updated Name',
            'email' => 'original@example.com',
        ]);

    $response->assertRedirect();
    $response->assertSessionHas('success');

    $user->refresh();
    expect($user->name)->toBe('Updated Name')
        ->and($user->email)->toBe('original@example.com')
        ->and($user->email_verified_at)->not->toBeNull();
});

it('resets email verification status when email is changed', function (): void {
    Notification::fake();

    $user = User::factory()->create([
        'name' => 'Test User',
        'email' => 'test@example.com',
        'email_verified_at' => now(),
    ]);

    $response = $this->actingAs($user)
        ->patch(route('profile.update'), [
            'name' => 'Test User',
            'email' => 'newemail@example.com',
        ]);

    $response->assertRedirect();
    $response->assertSessionHas('success');

    $user->refresh();
    expect($user->email)->toBe('newemail@example.com')
        ->and($user->email_verified_at)->toBeNull();
});

it('uploads and updates user profile avatar', function (): void {
    $user = User::factory()->create();

    $file = UploadedFile::fake()->image('avatar.jpg', 200, 200);

    $response = $this->actingAs($user)
        ->post(route('profile.avatar.upload'), [
            'avatar' => $file,
        ]);

    $response->assertRedirect();
    $response->assertSessionHas('success');

    $user->refresh();
    expect($user->avatar)->not->toBeNull();
    Storage::disk('public')->assertExists($user->avatar);
});

it('returns a same-origin avatar URL after uploading and revisiting the profile', function (): void {
    $this->withoutVite();
    config(['filesystems.disks.public.url' => 'http://localhost:8000/storage']);
    Storage::forgetDisk('public');
    $user = User::factory()->create();

    $this->actingAs($user)->post(route('profile.avatar.upload'), [
        'avatar' => UploadedFile::fake()->image('avatar.jpg'),
    ])->assertSessionHasNoErrors();

    $user->refresh();
    Storage::disk('public')->assertExists($user->avatar);

    $this->get(route('profile.edit'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page): AssertableInertia => $page
            ->where('auth.user.avatar_url', '/storage/'.$user->avatar)
        );
});

it('replaces old avatar when a new one is uploaded', function (): void {
    $user = User::factory()->create();

    $file1 = UploadedFile::fake()->image('avatar1.jpg');
    $this->actingAs($user)->post(route('profile.avatar.upload'), ['avatar' => $file1]);

    $user->refresh();
    $oldAvatar = $user->avatar;
    Storage::disk('public')->assertExists($oldAvatar);

    $file2 = UploadedFile::fake()->image('avatar2.png');
    $this->actingAs($user)->post(route('profile.avatar.upload'), ['avatar' => $file2]);

    $user->refresh();
    expect($user->avatar)->not->toBe($oldAvatar);
    Storage::disk('public')->assertExists($user->avatar);
    Storage::disk('public')->assertMissing($oldAvatar);
});

it('deletes user profile avatar', function (): void {
    $user = User::factory()->create();

    $file = UploadedFile::fake()->image('avatar.jpg');
    $this->actingAs($user)->post(route('profile.avatar.upload'), ['avatar' => $file]);

    $user->refresh();
    $avatarPath = $user->avatar;
    Storage::disk('public')->assertExists($avatarPath);

    $response = $this->actingAs($user)->delete(route('profile.avatar.destroy'));
    $response->assertRedirect();
    $response->assertSessionHas('success');

    $user->refresh();
    expect($user->avatar)->toBeNull();
    Storage::disk('public')->assertMissing($avatarPath);
});

it('updates user password when current password is valid', function (): void {
    $user = User::factory()->create([
        'password' => Hash::make('old-password'),
    ]);

    $response = $this->actingAs($user)
        ->put(route('profile.password.update'), [
            'current_password' => 'old-password',
            'password' => 'new-password-1234',
            'password_confirmation' => 'new-password-1234',
        ]);

    $response->assertRedirect();
    $response->assertSessionHas('success');

    $user->refresh();
    expect(Hash::check('new-password-1234', $user->password))->toBeTrue();
});

it('fails to update password when current password is invalid', function (): void {
    $user = User::factory()->create([
        'password' => Hash::make('old-password'),
    ]);

    $response = $this->actingAs($user)
        ->put(route('profile.password.update'), [
            'current_password' => 'wrong-password',
            'password' => 'new-password-1234',
            'password_confirmation' => 'new-password-1234',
        ]);

    $response->assertSessionHasErrors('current_password');

    $user->refresh();
    expect(Hash::check('old-password', $user->password))->toBeTrue();
});

it('logs out other browser sessions when valid password is provided', function (): void {
    $user = User::factory()->create([
        'password' => Hash::make('password123'),
    ]);

    $this->actingAs($user);
    $currentSessionId = session()->getId();

    // Insert multiple sessions
    DB::table('sessions')->insert([
        [
            'id' => $currentSessionId,
            'user_id' => $user->id,
            'ip_address' => '127.0.0.1',
            'user_agent' => 'Chrome',
            'payload' => 'payload1',
            'last_activity' => now()->timestamp,
        ],
        [
            'id' => 'other-session-id',
            'user_id' => $user->id,
            'ip_address' => '192.168.1.50',
            'user_agent' => 'Firefox',
            'payload' => 'payload2',
            'last_activity' => now()->timestamp,
        ],
    ]);

    $response = $this->post(route('profile.sessions.logout-others'), [
        'password' => 'password123',
    ]);

    $response->assertRedirect();
    $response->assertSessionHas('success');

    $remainingSessions = DB::table('sessions')->where('user_id', $user->id)->pluck('id');
    expect($remainingSessions)->not->toContain('other-session-id');
});

it('deletes user account when valid password is provided', function (): void {
    $user = User::factory()->create([
        'password' => Hash::make('password123'),
    ]);

    $response = $this->actingAs($user)
        ->delete(route('profile.destroy'), [
            'password' => 'password123',
        ]);

    $response->assertRedirect('/');
    $this->assertGuest();
    expect(User::query()->where('id', $user->id)->exists())->toBeFalse();
});

it('prevents account deletion when password is wrong', function (): void {
    $user = User::factory()->create([
        'password' => Hash::make('password123'),
    ]);

    $response = $this->actingAs($user)
        ->delete(route('profile.destroy'), [
            'password' => 'wrong-password',
        ]);

    $response->assertSessionHasErrors('password');
    $this->assertAuthenticatedAs($user);
    expect(User::query()->where('id', $user->id)->exists())->toBeTrue();
});
