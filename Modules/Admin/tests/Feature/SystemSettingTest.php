<?php

declare(strict_types=1);

namespace Modules\Admin\Tests\Feature;

use Illuminate\Support\Facades\Route;
use Inertia\Testing\AssertableInertia as Assert;
use Modules\Admin\Models\SystemSetting;
use Modules\Admin\Models\WhitelistedIp;
use Modules\Auth\Models\User;
use Modules\Role\Database\Seeders\RolesAndPermissionsSeeder;
use Modules\Role\Enums\RoleName;

beforeEach(function (): void {
    $this->seed(RolesAndPermissionsSeeder::class);
    $this->admin = User::factory()->create(['email_verified_at' => now()]);
    $this->admin->assignRole(RoleName::Admin->value);
});

test('unauthenticated users are redirected from system settings to login', function (): void {
    $response = $this->get('/admin/settings');

    $response->assertRedirect('/login');
});

test('non-admin users are forbidden from system settings', function (): void {
    $teacher = User::factory()->create(['email_verified_at' => now()]);
    $teacher->assignRole(RoleName::Teacher->value);

    $response = $this->actingAs($teacher)->get('/admin/settings');

    $response->assertForbidden();
});

test('visiting /settings redirects authenticated admin to /admin/settings', function (): void {
    $response = $this->actingAs($this->admin)->get('/settings');

    $response->assertRedirect(route('admin.settings.index'));
});

test('admin can view system settings index with settings, ips, and options', function (): void {
    $this->withoutVite();

    WhitelistedIp::create([
        'ip_address' => '192.168.1.50',
        'label' => 'Primary Gateway',
        'is_active' => true,
    ]);

    $response = $this->actingAs($this->admin)->get(route('admin.settings.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page): Assert => $page
        ->component('Admin/Settings/Index', false)
        ->has('settings')
        ->has('whitelistedIps.data')
        ->has('stats')
        ->has('languages')
        ->has('timezones')
        ->has('currentIp')
        ->has('filters')
        ->where('stats.total_ips', 1)
        ->where('stats.active_ips', 1)
    );
});

test('admin can update theme and appearance settings', function (): void {
    $response = $this->actingAs($this->admin)->post(route('admin.settings.update'), [
        'theme' => 'dark',
        'theme_color' => 'emerald',
    ]);

    $response->assertRedirect();
    $response->assertSessionHas('success');

    expect(SystemSetting::get('theme'))->toBe('dark')
        ->and(SystemSetting::get('theme_color'))->toBe('emerald');

    $this->withoutVite();
    $pageResponse = $this->actingAs($this->admin)->get(route('admin.settings.index'));
    $pageResponse->assertInertia(fn (Assert $page): Assert => $page
        ->where('settings.theme', 'dark')
        ->where('settings.theme_color', 'emerald')
    );
});

test('admin can update language and localization settings', function (): void {
    $response = $this->actingAs($this->admin)->post(route('admin.settings.update'), [
        'language' => 'fr',
        'fallback_language' => 'en',
        'timezone' => 'Europe/Paris',
        'date_format' => 'DD/MM/YYYY',
        'time_format' => '24h',
    ]);

    $response->assertRedirect();
    $response->assertSessionHas('success');

    expect(SystemSetting::get('language'))->toBe('fr')
        ->and(SystemSetting::get('timezone'))->toBe('Europe/Paris')
        ->and(SystemSetting::get('date_format'))->toBe('DD/MM/YYYY')
        ->and(SystemSetting::get('time_format'))->toBe('24h');
});

test('admin can whitelist an IPv4 address and CIDR subnet', function (): void {
    // Single IPv4
    $response1 = $this->actingAs($this->admin)->post(route('admin.settings.ips.store'), [
        'ip_address' => '10.0.0.15',
        'label' => 'Office Workstation',
        'description' => 'Main developer desk',
        'is_active' => true,
    ]);

    $response1->assertRedirect();
    $response1->assertSessionHas('success');

    $this->assertDatabaseHas('whitelisted_ips', [
        'ip_address' => '10.0.0.15',
        'label' => 'Office Workstation',
        'is_active' => true,
    ]);

    // CIDR Subnet
    $response2 = $this->actingAs($this->admin)->post(route('admin.settings.ips.store'), [
        'ip_address' => '192.168.100.0/24',
        'label' => 'Branch Subnet',
        'is_active' => true,
    ]);

    $response2->assertRedirect();
    $this->assertDatabaseHas('whitelisted_ips', [
        'ip_address' => '192.168.100.0/24',
        'label' => 'Branch Subnet',
    ]);
});

test('it validates and rejects invalid IP address formats', function (): void {
    $response = $this->actingAs($this->admin)->post(route('admin.settings.ips.store'), [
        'ip_address' => '999.999.999.999',
        'label' => 'Invalid IP',
    ]);

    $response->assertSessionHasErrors(['ip_address']);
});

test('admin can update a whitelisted IP entry', function (): void {
    $ip = WhitelistedIp::create([
        'ip_address' => '172.16.0.1',
        'label' => 'Old Label',
        'is_active' => true,
    ]);

    $response = $this->actingAs($this->admin)->put(route('admin.settings.ips.update', $ip), [
        'ip_address' => '172.16.0.2',
        'label' => 'Updated Label',
        'description' => 'Updated description',
        'is_active' => false,
    ]);

    $response->assertRedirect();
    $response->assertSessionHas('success');

    $ip->refresh();
    expect($ip->ip_address)->toBe('172.16.0.2')
        ->and($ip->label)->toBe('Updated Label')
        ->and($ip->is_active)->toBeFalse();
});

test('admin can toggle active status of whitelisted IP', function (): void {
    $ip = WhitelistedIp::create([
        'ip_address' => '192.168.1.99',
        'label' => 'Test IP',
        'is_active' => true,
    ]);

    $response = $this->actingAs($this->admin)->patch(route('admin.settings.ips.toggle', $ip));

    $response->assertRedirect();
    $ip->refresh();
    expect($ip->is_active)->toBeFalse();

    $this->actingAs($this->admin)->patch(route('admin.settings.ips.toggle', $ip));
    $ip->refresh();
    expect($ip->is_active)->toBeTrue();
});

test('admin can delete a whitelisted IP address', function (): void {
    $ip = WhitelistedIp::create([
        'ip_address' => '192.168.1.88',
        'label' => 'Temporary IP',
        'is_active' => true,
    ]);

    $response = $this->actingAs($this->admin)->delete(route('admin.settings.ips.destroy', $ip));

    $response->assertRedirect();
    $this->assertDatabaseMissing('whitelisted_ips', ['id' => $ip->id]);
});

test('admin can toggle global IP whitelist enforcement', function (): void {
    expect(SystemSetting::get('ip_whitelist_enabled'))->toBeFalse();

    $response = $this->actingAs($this->admin)->post(route('admin.settings.ips.toggle-whitelist'), [
        'enabled' => true,
    ]);

    $response->assertRedirect();
    expect(SystemSetting::get('ip_whitelist_enabled'))->toBeTrue();
});

test('IP whitelist middleware allows authorized IPs and denies unauthorized IPs when active', function (): void {
    Route::middleware(['web', 'ip.whitelist'])->get('/_test-ip-protected', fn () => response('Protected Area'));

    // 1. When whitelist is disabled, any IP is permitted
    SystemSetting::set('ip_whitelist_enabled', false);
    $response1 = $this->withServerVariables(['REMOTE_ADDR' => '203.0.113.5'])->get('/_test-ip-protected');
    $response1->assertOk();

    // 2. Enable whitelist enforcement
    SystemSetting::set('ip_whitelist_enabled', true);

    // Whitelist a specific IP and subnet
    WhitelistedIp::create([
        'ip_address' => '203.0.113.50',
        'label' => 'Authorized IP',
        'is_active' => true,
    ]);

    WhitelistedIp::create([
        'ip_address' => '198.51.100.0/24',
        'label' => 'Authorized Subnet',
        'is_active' => true,
    ]);

    // Authorized exact IP succeeds
    $response2 = $this->withServerVariables(['REMOTE_ADDR' => '203.0.113.50'])->get('/_test-ip-protected');
    $response2->assertOk();

    // Authorized subnet IP succeeds
    $response3 = $this->withServerVariables(['REMOTE_ADDR' => '198.51.100.42'])->get('/_test-ip-protected');
    $response3->assertOk();

    // Unauthorized external IP gets 403 Forbidden
    $response4 = $this->withServerVariables(['REMOTE_ADDR' => '203.0.113.99'])->get('/_test-ip-protected');
    $response4->assertForbidden();
});
