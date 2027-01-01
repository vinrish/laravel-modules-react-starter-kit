<?php

declare(strict_types=1);

use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;
use InvalidArgumentException;
use Modules\Admin\Services\ModuleManager;
use Modules\Auth\Models\User;
use Modules\Communications\Contracts\WhatsAppSender;
use Modules\Communications\Enums\WhatsAppMediaType;
use Modules\Communications\Events\WhatsAppMessageReceived;
use Modules\Communications\Exceptions\WhatsAppGatewayNotConfiguredException;
use Modules\Communications\Exceptions\WhatsAppGatewayRejectedException;
use Modules\Communications\Models\WhatsAppGateway;
use Modules\Communications\Models\WhatsAppIncomingMessage;
use Modules\Communications\Models\WhatsAppTemplate;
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
        'app_secret' => 'whatsapp-app-secret-private',
        'webhook_verify_token' => 'whatsapp-webhook-token-private',
        'is_enabled' => true,
        'is_default' => true,
    ];
}

/**
 * @return array{name: string, key: string, template_name: string, language_code: string, parameter_names: list<string>}
 */
function whatsAppTemplatePayload(): array
{
    return [
        'name' => 'Enrollment Reminder',
        'key' => 'enrollment.reminder',
        'template_name' => 'enrollment_reminder',
        'language_code' => 'en_US',
        'parameter_names' => ['first_name', 'school_name'],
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
            ->where('whatsAppGateways.0.appSecretConfigured', true)
            ->where('whatsAppGateways.0.webhookVerifyTokenConfigured', true)
            ->missing('whatsAppGateways.0.accessToken')
            ->missing('whatsAppGateways.0.appSecret')
            ->missing('whatsAppGateways.0.webhookVerifyToken')
        )
        ->assertDontSee('whatsapp-access-token-private')
        ->assertDontSee('whatsapp-app-secret-private')
        ->assertDontSee('whatsapp-webhook-token-private');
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

    $whatsAppTemplateLink = collect($communicationsGroup['items'])->firstWhere('title', 'WhatsApp Templates');

    expect($whatsAppTemplateLink['permission'] ?? null)->toBe('settings.view')
        ->and($whatsAppTemplateLink['href'] ?? null)->toBe('/admin/communications/whatsapp-templates');
});

it('allows authorized admins to create and view WhatsApp template mappings', function (): void {
    $admin = whatsAppGatewayTestAdmin(PermissionName::ViewSystemSettings, PermissionName::UpdateSystemSettings);
    config()->set('inertia.ssr.enabled', false);

    $this->withoutVite()
        ->actingAs($admin)
        ->post(route('admin.communications.whatsapp-templates.store'), whatsAppTemplatePayload())
        ->assertRedirect();

    $template = WhatsAppTemplate::query()->where('key', 'enrollment.reminder')->firstOrFail();
    $this->assertModelExists($template);

    $this->get(route('admin.communications.whatsapp-templates.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->component('Communications/WhatsAppTemplates/Index', false)
            ->where('templates.0.key', 'enrollment.reminder')
            ->where('templates.0.templateName', 'enrollment_reminder')
            ->where('templates.0.parameterNames', ['first_name', 'school_name'])
        );
});

it('forbids users without settings permissions from creating WhatsApp templates', function (): void {
    $user = User::factory()->create(['email_verified_at' => now()]);

    $this->actingAs($user)
        ->post(route('admin.communications.whatsapp-templates.store'), whatsAppTemplatePayload())
        ->assertForbidden();

    expect(WhatsAppTemplate::query()->exists())->toBeFalse();
});

it('rejects invalid Meta template parameters without saving the mapping', function (): void {
    $admin = whatsAppGatewayTestAdmin(PermissionName::UpdateSystemSettings);
    $payload = whatsAppTemplatePayload();
    $payload['parameter_names'] = ['first name'];

    $this->actingAs($admin)
        ->post(route('admin.communications.whatsapp-templates.store'), $payload)
        ->assertInvalid(['parameter_names.0']);

    expect(WhatsAppTemplate::query()->exists())->toBeFalse();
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
    $encryptedAppSecret = DB::table('whatsapp_gateways')->where('id', $gateway->getKey())->value('app_secret');
    $encryptedVerifyToken = DB::table('whatsapp_gateways')->where('id', $gateway->getKey())->value('webhook_verify_token');

    $this->assertDatabaseHas('whatsapp_gateways', [
        'name' => 'Primary WhatsApp',
        'phone_number_id' => '323456789012345',
        'is_enabled' => true,
        'is_default' => true,
    ]);

    expect($gateway->access_token)->toBe('whatsapp-access-token-private')
        ->and($encryptedToken)->not->toBe('whatsapp-access-token-private')
        ->and($gateway->app_secret)->toBe('whatsapp-app-secret-private')
        ->and($encryptedAppSecret)->not->toBe('whatsapp-app-secret-private')
        ->and($gateway->webhook_verify_token)->toBe('whatsapp-webhook-token-private')
        ->and($encryptedVerifyToken)->not->toBe('whatsapp-webhook-token-private')
        ->and($gateway->toArray())->not->toHaveKeys(['access_token', 'app_secret', 'webhook_verify_token'])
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
        ->and($backup->fresh()->app_secret)->toBe('whatsapp-app-secret-private')
        ->and($backup->fresh()->webhook_verify_token)->toBe('whatsapp-webhook-token-private')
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

it('sends an approved WhatsApp template using its ordered body parameters', function (): void {
    createWhatsAppGatewayForTest('WhatsApp Main');
    WhatsAppTemplate::query()->create([
        'name' => 'School Welcome',
        'key' => 'school.welcome',
        'template_name' => 'school_welcome',
        'language_code' => 'en_US',
        'parameter_names' => ['first_name', 'school_name'],
    ]);
    Http::preventStrayRequests();
    Http::fake([
        'https://graph.facebook.com/v25.0/123456789012345/messages' => Http::response([
            'messages' => [['id' => 'wamid.TEMPLATE123']],
        ]),
    ]);

    $result = app(WhatsAppSender::class)->sendTemplate('+254700000001', 'school.welcome', [
        'first_name' => 'Amina',
        'school_name' => 'North School',
    ]);

    Http::assertSent(fn (Request $request): bool => $request->data()['template'] === [
        'name' => 'school_welcome',
        'language' => ['code' => 'en_US'],
        'components' => [[
            'type' => 'body',
            'parameters' => [
                ['type' => 'text', 'text' => 'Amina'],
                ['type' => 'text', 'text' => 'North School'],
            ],
        ]],
    ]);

    expect($result->messageIds)->toBe(['wamid.TEMPLATE123']);
});

it('sends to a Meta BSUID using the recipient field instead of a phone number field', function (): void {
    createWhatsAppGatewayForTest('WhatsApp Main');
    Http::preventStrayRequests();
    Http::fake([
        'https://graph.facebook.com/v25.0/123456789012345/messages' => Http::response([
            'messages' => [['id' => 'wamid.BSUID123']],
        ]),
    ]);

    $result = app(WhatsAppSender::class)->sendText('US.13491208655302741918', 'Welcome.');

    Http::assertSent(fn (Request $request): bool => ($request->data()['recipient'] ?? null) === 'US.13491208655302741918'
        && ! array_key_exists('to', $request->data()));

    expect($result->messageIds)->toBe(['wamid.BSUID123']);
});

it('rejects a WhatsApp template send when a required parameter is missing', function (): void {
    createWhatsAppGatewayForTest('WhatsApp Main');
    WhatsAppTemplate::query()->create([
        'name' => 'School Welcome',
        'key' => 'school.welcome',
        'template_name' => 'school_welcome',
        'language_code' => 'en_US',
        'parameter_names' => ['first_name'],
    ]);
    Http::preventStrayRequests();

    expect(fn (): mixed => app(WhatsAppSender::class)->sendTemplate('+254700000001', 'school.welcome', []))
        ->toThrow(InvalidArgumentException::class, 'missing');
});

it('sends WhatsApp media by HTTPS URL with the correct message payload', function (): void {
    createWhatsAppGatewayForTest('WhatsApp Main');
    Http::preventStrayRequests();
    Http::fake([
        'https://graph.facebook.com/v25.0/123456789012345/messages' => Http::response([
            'messages' => [['id' => 'wamid.MEDIA123']],
        ]),
    ]);

    $result = app(WhatsAppSender::class)->sendMedia(
        '+254700000001',
        WhatsAppMediaType::Document,
        'https://cdn.example.test/reports/term-report.pdf',
        caption: 'Term report',
        filename: 'term-report.pdf',
    );

    Http::assertSent(fn (Request $request): bool => $request->data() === [
        'messaging_product' => 'whatsapp',
        'recipient_type' => 'individual',
        'to' => '254700000001',
        'type' => 'document',
        'document' => [
            'link' => 'https://cdn.example.test/reports/term-report.pdf',
            'caption' => 'Term report',
            'filename' => 'term-report.pdf',
        ],
    ]);

    expect($result->messageIds)->toBe(['wamid.MEDIA123']);
});

it('sends WhatsApp media using a Meta media ID', function (): void {
    createWhatsAppGatewayForTest('WhatsApp Main');
    Http::preventStrayRequests();
    Http::fake([
        'https://graph.facebook.com/v25.0/123456789012345/messages' => Http::response([
            'messages' => [['id' => 'wamid.MEDIAID123']],
        ]),
    ]);

    $result = app(WhatsAppSender::class)->sendMedia(
        '+254700000001',
        WhatsAppMediaType::Image,
        '101234567890123',
    );

    Http::assertSent(fn (Request $request): bool => $request->data()['image'] === ['id' => '101234567890123']);

    expect($result->messageIds)->toBe(['wamid.MEDIAID123']);
});

it('rejects insecure WhatsApp media links before sending', function (): void {
    createWhatsAppGatewayForTest('WhatsApp Main');
    Http::preventStrayRequests();

    expect(fn (): mixed => app(WhatsAppSender::class)->sendMedia(
        '+254700000001',
        WhatsAppMediaType::Image,
        'http://cdn.example.test/image.jpg',
    ))->toThrow(InvalidArgumentException::class, 'HTTPS URL or media ID');
});

it('verifies a WhatsApp webhook subscription token and returns the challenge', function (): void {
    createWhatsAppGatewayForTest('WhatsApp Main');

    $this->get('/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=whatsapp-webhook-token-private&hub.challenge=challenge-123')
        ->assertOk()
        ->assertSeeText('challenge-123');

    $this->get('/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=wrong-token&hub.challenge=challenge-123')
        ->assertForbidden();
});

it('persists and dispatches a verified WhatsApp inbound message only once', function (): void {
    createWhatsAppGatewayForTest('WhatsApp Main');
    Event::fake([WhatsAppMessageReceived::class]);

    $payload = [
        'object' => 'whatsapp_business_account',
        'entry' => [[
            'id' => 'business-account-123',
            'changes' => [[
                'field' => 'messages',
                'value' => [
                    'messaging_product' => 'whatsapp',
                    'metadata' => [
                        'display_phone_number' => '254700000000',
                        'phone_number_id' => '123456789012345',
                    ],
                    'contacts' => [['profile' => ['name' => 'Amina'], 'wa_id' => '254700000001', 'user_id' => 'US.13491208655302741918']],
                    'messages' => [[
                        'from' => '254700000001',
                        'from_user_id' => 'US.13491208655302741918',
                        'id' => 'wamid.INBOUND123',
                        'timestamp' => '1798822560',
                        'type' => 'text',
                        'text' => ['body' => 'I need help with enrollment.'],
                    ]],
                ],
            ]],
        ]],
    ];
    $signature = 'sha256='.hash_hmac('sha256', json_encode($payload, JSON_THROW_ON_ERROR), 'whatsapp-app-secret-private');

    $this->postJson('/webhooks/whatsapp', $payload, ['X-Hub-Signature-256' => $signature])->assertOk();
    $this->postJson('/webhooks/whatsapp', $payload, ['X-Hub-Signature-256' => $signature])->assertOk();

    $message = WhatsAppIncomingMessage::query()->where('message_id', 'wamid.INBOUND123')->firstOrFail();

    expect($message->sender_id)->toBe('254700000001')
        ->and($message->sender_user_id)->toBe('US.13491208655302741918')
        ->and($message->sender_name)->toBe('Amina')
        ->and($message->type)->toBe('text')
        ->and($message->text)->toBe('I need help with enrollment.');

    $this->assertDatabaseCount('whatsapp_incoming_messages', 1);
    Event::assertDispatchedTimes(WhatsAppMessageReceived::class, 1);
});

it('rejects WhatsApp webhook payloads with invalid signatures', function (): void {
    createWhatsAppGatewayForTest('WhatsApp Main');

    $this->postJson('/webhooks/whatsapp', [
        'object' => 'whatsapp_business_account',
        'entry' => [],
    ], ['X-Hub-Signature-256' => 'sha256=invalid'])
        ->assertForbidden();

    $this->assertDatabaseCount('whatsapp_incoming_messages', 0);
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
        ->toThrow(InvalidArgumentException::class, 'E.164 phone numbers or Meta BSUIDs');
});
