<?php

declare(strict_types=1);

use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;
use InvalidArgumentException;
use Modules\Admin\Services\ModuleManager;
use Modules\Auth\Models\User;
use Modules\Communications\Contracts\WhatsAppSender;
use Modules\Communications\Exceptions\WhatsAppGatewayNotConfiguredException;
use Modules\Communications\Exceptions\WhatsAppGatewayRejectedException;
use Modules\Communications\Models\WhatsAppGateway;
use Modules\Role\Database\Seeders\RolesAndPermissionsSeeder;
use Modules\Role\Enums\PermissionName;
use Spatie\Permission\Models\Permission;

beforeEach(function (): void {
    $this->seed(RolesAndPermissionsSeeder::class);
});

function whatsAppGatewayTestAdmin(PermissionName ...$permissions): User
{
    $user = User::factory()->create(['email_verified_at' => now()]);

    foreach ($permissions as $permission) {
        $user->givePermissionTo(Permission::findOrCreate($permission->value, 'web'));
    }

    return $user;
}

function whatsAppGatewayPayload(string $name = 'Primary WhatsApp'): array
{
    return [
        'name' => $name,
        'phone_number_id' => '123456789012345',
        'access_token' => 'whatsapp-access-token-private',
        'is_enabled' => true,
        'is_default' => true,
    ];
}

function createWhatsAppGatewayForTest(string $name, bool $isDefault = true, bool $isEnabled = true): WhatsAppGateway
{
    return WhatsAppGateway::query()->create([
        ...whatsAppGatewayPayload($name),
        'phone_number_id' => (string) (123456789012345 + WhatsAppGateway::query()->count()),
        'is_default' => $isDefault,
        'is_enabled' => $isEnabled,
    ]);
}

it('redirects guests to sign in before exposing WhatsApp gateway settings', function (): void {
    $this->get('/admin/communications/whatsapp-gateways')
        ->assertRedirect('/login');
});

it('lists configured gateways without returning saved access tokens', function (): void {
    $gateway = createWhatsAppGatewayForTest('School WhatsApp');
    $viewer = whatsAppGatewayTestAdmin(PermissionName::ViewSystemSettings);
    config()->set('inertia.ssr.enabled', false);

    $this->withoutVite()
        ->actingAs($viewer)
        ->get(route('admin.communications.whatsapp-gateways.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->component('Communications/WhatsAppGateways/Index', false)
            ->where('whatsAppGateways.0.id', $gateway->getKey())
            ->where('whatsAppGateways.0.phoneNumberId', '123456789012345')
            ->where('whatsAppGateways.0.accessTokenConfigured', true)
            ->missing('whatsAppGateways.0.accessToken')
        )
        ->assertDontSee('whatsapp-access-token-private');
});

it('forbids users without settings permissions from viewing WhatsApp gateways', function (): void {
    $user = User::factory()->create(['email_verified_at' => now()]);

    $this->actingAs($user)
        ->get('/admin/communications/whatsapp-gateways')
        ->assertForbidden();
});

it('shows the WhatsApp gateway sidebar link to users with settings view access', function (): void {
    $navigation = resolve(ModuleManager::class)->adminSidebarNavigation();
    $communicationsGroup = collect($navigation)->firstWhere('module', 'Communications');
    $whatsAppGatewayLink = collect($communicationsGroup['items'])->firstWhere('title', 'WhatsApp Gateways');

    expect($whatsAppGatewayLink['permission'] ?? null)->toBe('settings.view')
        ->and($whatsAppGatewayLink['href'] ?? null)->toBe('/admin/communications/whatsapp-gateways');
});

it('forbids users without settings update access from creating WhatsApp gateways', function (): void {
    $user = User::factory()->create(['email_verified_at' => now()]);

    $this->actingAs($user)
        ->post('/admin/communications/whatsapp-gateways', whatsAppGatewayPayload())
        ->assertForbidden();

    expect(WhatsAppGateway::query()->exists())->toBeFalse();
});

it('creates an encrypted WhatsApp gateway and replaces the previous default', function (): void {
    $existingDefault = createWhatsAppGatewayForTest('Backup WhatsApp');
    $admin = whatsAppGatewayTestAdmin(PermissionName::UpdateSystemSettings);

    $payload = whatsAppGatewayPayload();
    $payload['phone_number_id'] = '323456789012345';

    $this->actingAs($admin)
        ->post(route('admin.communications.whatsapp-gateways.store'), $payload)
        ->assertRedirect();

    $gateway = WhatsAppGateway::query()->where('name', 'Primary WhatsApp')->firstOrFail();
    $encryptedToken = DB::table('whatsapp_gateways')->where('id', $gateway->getKey())->value('access_token');

    $this->assertDatabaseHas('whatsapp_gateways', [
        'name' => 'Primary WhatsApp',
        'phone_number_id' => '323456789012345',
        'is_enabled' => true,
        'is_default' => true,
    ]);

    expect($gateway->access_token)->toBe('whatsapp-access-token-private')
        ->and($encryptedToken)->not->toBe('whatsapp-access-token-private')
        ->and($existingDefault->fresh()->is_default)->toBeFalse();
});

it('rejects invalid phone number identifiers and disabled defaults', function (): void {
    $admin = whatsAppGatewayTestAdmin(PermissionName::UpdateSystemSettings);
    $payload = whatsAppGatewayPayload();
    $payload['phone_number_id'] = 'not-a-meta-id';
    $payload['is_enabled'] = false;

    $this->actingAs($admin)
        ->post(route('admin.communications.whatsapp-gateways.store'), $payload)
        ->assertInvalid(['phone_number_id', 'is_default']);

    expect(WhatsAppGateway::query()->exists())->toBeFalse();
});

it('preserves the access token when updating a gateway without replacing it', function (): void {
    $gateway = createWhatsAppGatewayForTest('WhatsApp Main');
    $backup = createWhatsAppGatewayForTest('WhatsApp Backup', isDefault: false);
    $admin = whatsAppGatewayTestAdmin(PermissionName::UpdateSystemSettings);

    $this->actingAs($admin)
        ->put(route('admin.communications.whatsapp-gateways.update', $backup), [
            'name' => 'WhatsApp Backup',
            'phone_number_id' => '223456789012345',
            'access_token' => '',
            'is_enabled' => true,
            'is_default' => true,
        ])
        ->assertRedirect();

    expect($backup->fresh()->access_token)->toBe('whatsapp-access-token-private')
        ->and($backup->fresh()->is_default)->toBeTrue()
        ->and($gateway->fresh()->is_default)->toBeFalse();
});

it('selects an enabled replacement when deleting the default gateway', function (): void {
    $default = createWhatsAppGatewayForTest('WhatsApp Default');
    $replacement = createWhatsAppGatewayForTest('WhatsApp Replacement', isDefault: false);
    $admin = whatsAppGatewayTestAdmin(PermissionName::UpdateSystemSettings);

    $this->actingAs($admin)
        ->delete(route('admin.communications.whatsapp-gateways.destroy', $default))
        ->assertRedirect();

    $this->assertModelMissing($default);
    expect($replacement->fresh()->is_default)->toBeTrue();
});

it('sends a text message through the configured default Cloud API gateway', function (): void {
    $gateway = createWhatsAppGatewayForTest('WhatsApp Main');
    Http::preventStrayRequests();
    Http::fake([
        'https://graph.facebook.com/v25.0/123456789012345/messages' => Http::response([
            'messages' => [['id' => 'wamid.HBgLMESSAGE123']],
        ]),
    ]);

    $result = app(WhatsAppSender::class)->sendText('+254700000001', 'Welcome to school.');

    Http::assertSent(fn (Request $request): bool => $request->url() === 'https://graph.facebook.com/v25.0/123456789012345/messages'
        && $request->method() === 'POST'
        && $request->hasHeader('Authorization', 'Bearer whatsapp-access-token-private')
        && $request->data() === [
            'messaging_product' => 'whatsapp',
            'recipient_type' => 'individual',
            'to' => '254700000001',
            'type' => 'text',
            'text' => ['preview_url' => false, 'body' => 'Welcome to school.'],
        ]);

    expect($result->gatewayName)->toBe('WhatsApp Main')
        ->and($result->messageIds)->toBe(['wamid.HBgLMESSAGE123'])
        ->and($gateway->access_token)->toBe('whatsapp-access-token-private');
});

it('sends to every recipient through the explicitly selected enabled gateway', function (): void {
    createWhatsAppGatewayForTest('WhatsApp Default');
    createWhatsAppGatewayForTest('WhatsApp Secondary', isDefault: false);
    Http::preventStrayRequests();
    Http::fake([
        'https://graph.facebook.com/v25.0/*/messages' => Http::sequence()
            ->push(['messages' => [['id' => 'wamid.ONE']]])
            ->push(['messages' => [['id' => 'wamid.TWO']]]),
    ]);

    $result = app(WhatsAppSender::class)->sendText(
        ['+254700000001', '254700000002'],
        'School is closed today.',
        'WhatsApp Secondary',
    );

    Http::assertSent(fn (Request $request): bool => $request->url() === 'https://graph.facebook.com/v25.0/123456789012346/messages'
        && $request->data()['to'] === '254700000001');

    expect($result->gatewayName)->toBe('WhatsApp Secondary')
        ->and($result->messageIds)->toBe(['wamid.ONE', 'wamid.TWO']);
});

it('reports when no enabled WhatsApp gateway is available', function (): void {
    createWhatsAppGatewayForTest('Disabled WhatsApp', isEnabled: false);

    expect(fn (): mixed => app(WhatsAppSender::class)->sendText('+254700000001', 'Welcome.'))
        ->toThrow(WhatsAppGatewayNotConfiguredException::class);
});

it('rejects provider errors without exposing the access token', function (): void {
    createWhatsAppGatewayForTest('WhatsApp Main');
    Http::preventStrayRequests();
    Http::fake([
        'https://graph.facebook.com/v25.0/123456789012345/messages' => Http::response([
            'error' => ['message' => 'Invalid access token'],
        ], 401),
    ]);

    $exception = null;

    try {
        app(WhatsAppSender::class)->sendText('+254700000001', 'Welcome.');
    } catch (WhatsAppGatewayRejectedException $rejectedException) {
        $exception = $rejectedException;
    }

    expect($exception?->getMessage())
        ->toContain('WhatsApp gateway [WhatsApp Main] rejected')
        ->not->toContain('whatsapp-access-token-private');
});

it('rejects malformed E.164 recipients before making a request', function (): void {
    createWhatsAppGatewayForTest('WhatsApp Main');
    Http::preventStrayRequests();

    expect(fn (): mixed => app(WhatsAppSender::class)->sendText('254-700-000-001', 'Welcome.'))
        ->toThrow(InvalidArgumentException::class, 'valid E.164 phone numbers');
});
