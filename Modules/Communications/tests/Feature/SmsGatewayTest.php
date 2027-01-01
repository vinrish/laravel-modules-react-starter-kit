<?php

declare(strict_types=1);

use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;
use Modules\Admin\Services\ModuleManager;
use Modules\Auth\Models\User;
use Modules\Communications\Contracts\SmsSender;
use Modules\Communications\Enums\SmsGatewayProvider;
use Modules\Communications\Exceptions\SmsGatewayNotConfiguredException;
use Modules\Communications\Exceptions\SmsGatewayRejectedException;
use Modules\Communications\Exceptions\SmsTemplateNotFoundException;
use Modules\Communications\Exceptions\SmsTemplateVariablesMissingException;
use Modules\Communications\Models\SmsGateway;
use Modules\Communications\Models\SmsTemplate;
use Modules\Communications\Policies\SmsGatewayPolicy;
use Modules\Communications\Services\Sms\SmsTemplateService;
use Modules\Role\Database\Seeders\RolesAndPermissionsSeeder;
use Modules\Role\Enums\PermissionName;
use Spatie\Permission\Models\Permission;

beforeEach(function (): void {
    $this->seed(RolesAndPermissionsSeeder::class);
});

function smsGatewayTestAdmin(PermissionName ...$permissions): User
{
    $user = User::factory()->create(['email_verified_at' => now()]);

    foreach ($permissions as $permission) {
        $user->givePermissionTo(Permission::findOrCreate($permission->value, 'web'));
    }

    return $user;
}

/**
 * @param  array<string, string>  $credentials
 */
function createSmsGatewayForTest(
    string $name,
    SmsGatewayProvider $provider,
    array $credentials,
    bool $isDefault = true,
    bool $isEnabled = true,
): SmsGateway {
    return SmsGateway::query()->create([
        'name' => $name,
        'provider' => $provider,
        'credentials' => $credentials,
        'is_enabled' => $isEnabled,
        'is_default' => $isDefault,
    ]);
}

function talksasaGatewayCredentials(): array
{
    return [
        'api_token' => 'talksasa-token-private',
        'sender_id' => 'Campus',
    ];
}

function smsGatewayPayload(string $name = 'Talksasa Primary'): array
{
    return [
        'name' => $name,
        'provider' => 'talksasa',
        'credentials' => talksasaGatewayCredentials(),
        'is_enabled' => true,
        'is_default' => true,
    ];
}

function createSmsTemplateForTest(string $name, string $key, string $body): SmsTemplate
{
    return SmsTemplate::query()->create([
        'name' => $name,
        'key' => $key,
        'body' => $body,
    ]);
}

it('redirects guests to sign in before exposing SMS gateway settings', function (): void {
    $this->get('/admin/communications/sms-gateways')
        ->assertRedirect('/login');
});

it('shows configured gateways without returning saved credentials', function (): void {
    $gateway = createSmsGatewayForTest('School Talksasa', SmsGatewayProvider::Talksasa, talksasaGatewayCredentials());
    $viewer = smsGatewayTestAdmin(PermissionName::ViewSystemSettings);

    $this->withoutVite()
        ->actingAs($viewer)
        ->get(route('admin.communications.sms-gateways.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->component('Communications/SmsGateways/Index', false)
            ->where('smsGateways.0.id', $gateway->getKey())
            ->where('smsGateways.0.credentialsConfigured', true)
            ->missing('smsGateways.0.credentials')
            ->where('providers.0.value', 'twilio')
            ->where('providers.1.value', 'nexmo')
            ->where('providers.2.value', 'talksasa')
        )
        ->assertDontSee('talksasa-token-private');
});

it('forbids users without settings permissions from viewing SMS gateways', function (): void {
    $user = User::factory()->create(['email_verified_at' => now()]);

    $this->actingAs($user)
        ->get(route('admin.communications.sms-gateways.index'))
        ->assertForbidden();
});

it('creates encrypted gateway credentials and replaces the previous default', function (): void {
    $existingDefault = createSmsGatewayForTest(
        'Twilio Backup',
        SmsGatewayProvider::Twilio,
        ['account_sid' => 'AC-old', 'auth_token' => 'old-token', 'from' => '+15550000000'],
    );
    $admin = smsGatewayTestAdmin(PermissionName::UpdateSystemSettings);

    $response = $this->actingAs($admin)
        ->post(route('admin.communications.sms-gateways.store'), smsGatewayPayload());

    $response->assertRedirect();
    $this->assertDatabaseHas('sms_gateways', [
        'name' => 'Talksasa Primary',
        'provider' => 'talksasa',
        'is_enabled' => true,
        'is_default' => true,
    ]);

    $gateway = SmsGateway::query()->where('name', 'Talksasa Primary')->firstOrFail();
    $encryptedCredentials = DB::table('sms_gateways')->where('id', $gateway->getKey())->value('credentials');

    expect($gateway->credentials)->toBe(talksasaGatewayCredentials())
        ->and($encryptedCredentials)->not->toBe('talksasa-token-private')
        ->and($existingDefault->fresh()->is_default)->toBeFalse();
});

it('rejects invalid providers with a validation message', function (): void {
    $admin = smsGatewayTestAdmin(PermissionName::UpdateSystemSettings);
    $payload = smsGatewayPayload();
    $payload['provider'] = 'unlisted-provider';

    $this->actingAs($admin)
        ->post(route('admin.communications.sms-gateways.store'), $payload)
        ->assertInvalid(['provider' => 'The selected provider is invalid.']);
});

it('rejects credentials that are not defined for the selected provider', function (): void {
    $admin = smsGatewayTestAdmin(PermissionName::UpdateSystemSettings);
    $payload = smsGatewayPayload();
    $payload['credentials']['unexpected_secret'] = 'must-not-be-saved';

    $this->actingAs($admin)
        ->post(route('admin.communications.sms-gateways.store'), $payload)
        ->assertInvalid(['credentials']);

    expect(SmsGateway::query()->exists())->toBeFalse();
});

it('allows a long numeric Talksasa sender number but limits alphanumeric sender IDs', function (): void {
    $admin = smsGatewayTestAdmin(PermissionName::UpdateSystemSettings);
    $payload = smsGatewayPayload('Long numeric sender');
    $payload['credentials']['sender_id'] = '+254712345678';

    $this->actingAs($admin)
        ->post(route('admin.communications.sms-gateways.store'), $payload)
        ->assertRedirect();

    expect(SmsGateway::query()->where('name', 'Long numeric sender')->exists())->toBeTrue();

    $payload['name'] = 'Invalid alphanumeric sender';
    $payload['credentials']['sender_id'] = 'SenderNameLong';

    $this->actingAs($admin)
        ->post(route('admin.communications.sms-gateways.store'), $payload)
        ->assertInvalid(['credentials.sender_id']);
});

it('rejects a disabled default gateway with a validation message', function (): void {
    $admin = smsGatewayTestAdmin(PermissionName::UpdateSystemSettings);
    $payload = smsGatewayPayload();
    $payload['is_enabled'] = false;

    $this->actingAs($admin)
        ->post(route('admin.communications.sms-gateways.store'), $payload)
        ->assertInvalid(['is_default' => 'A disabled gateway cannot be selected as the default.']);
});

it('keeps existing credentials when gateway fields are left blank during an update', function (): void {
    $gateway = createSmsGatewayForTest('School Talksasa', SmsGatewayProvider::Talksasa, talksasaGatewayCredentials());
    $admin = smsGatewayTestAdmin(PermissionName::UpdateSystemSettings);

    $this->actingAs($admin)
        ->put(route('admin.communications.sms-gateways.update', $gateway), [
            'name' => 'Updated Talksasa',
            'provider' => 'talksasa',
            'credentials' => ['api_token' => '', 'sender_id' => ''],
            'is_enabled' => true,
            'is_default' => true,
        ])
        ->assertRedirect();

    expect($gateway->fresh()->name)->toBe('Updated Talksasa')
        ->and($gateway->fresh()->credentials)->toBe(talksasaGatewayCredentials());
});

it('promotes an enabled gateway when the current default is deleted', function (): void {
    $default = createSmsGatewayForTest('Default Talksasa', SmsGatewayProvider::Talksasa, talksasaGatewayCredentials());
    $replacement = createSmsGatewayForTest(
        'Backup Twilio',
        SmsGatewayProvider::Twilio,
        ['account_sid' => 'AC-backup', 'auth_token' => 'backup-token', 'from' => '+15550000000'],
        false,
    );
    $admin = smsGatewayTestAdmin(PermissionName::UpdateSystemSettings);

    $this->actingAs($admin)
        ->delete(route('admin.communications.sms-gateways.destroy', $default))
        ->assertRedirect();

    $this->assertModelMissing($default);
    expect($replacement->fresh()->is_default)->toBeTrue();
});

it('authorizes gateway access using separate view and update settings permissions', function (): void {
    $policy = new SmsGatewayPolicy;
    $viewer = smsGatewayTestAdmin(PermissionName::ViewSystemSettings);
    $manager = smsGatewayTestAdmin(PermissionName::UpdateSystemSettings);
    $unprivileged = User::factory()->create();

    expect($policy->viewAny($viewer))->toBeTrue()
        ->and($policy->create($viewer))->toBeFalse()
        ->and($policy->create($manager))->toBeTrue()
        ->and($policy->viewAny($unprivileged))->toBeFalse();
});

it('shows the SMS gateway sidebar link only to users with settings view access', function (): void {
    $navigation = resolve(ModuleManager::class)->adminSidebarNavigation();
    $communicationsGroup = collect($navigation)->firstWhere('module', 'Communications');

    expect($communicationsGroup['items'][0]['permission'] ?? null)->toBe('settings.view');
});

it('opens a separate SMS template page for users with settings view access', function (): void {
    $viewer = smsGatewayTestAdmin(PermissionName::ViewSystemSettings);

    $this->withoutVite()
        ->actingAs($viewer)
        ->get('/admin/communications/sms-templates')
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->component('Communications/SmsTemplates/Index', false)
            ->where('templates', [])
        );
});

it('lists templates with their placeholders on the separate templates page', function (): void {
    createSmsTemplateForTest('Attendance Alert', 'attendance.absent', 'Hello {{ student_name }}.');
    $viewer = smsGatewayTestAdmin(PermissionName::ViewSystemSettings);

    $this->withoutVite()
        ->actingAs($viewer)
        ->get(route('admin.communications.sms-templates.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->component('Communications/SmsTemplates/Index', false)
            ->where('templates.0.key', 'attendance.absent')
            ->where('templates.0.variables', ['student_name'])
        );
});

it('creates reusable SMS templates without requiring a gateway configuration', function (): void {
    $admin = smsGatewayTestAdmin(PermissionName::UpdateSystemSettings);

    $this->actingAs($admin)
        ->post(route('admin.communications.sms-templates.store'), [
            'name' => 'Attendance Alert',
            'key' => 'attendance.absent',
            'body' => 'Hello {{ parent_name }}, {{ student_name }} was marked absent.',
        ])
        ->assertRedirect();

    $this->assertDatabaseHas('sms_templates', [
        'name' => 'Attendance Alert',
        'key' => 'attendance.absent',
    ]);

    expect(SmsGateway::query()->exists())->toBeFalse()
        ->and(SmsTemplate::query()->where('key', 'attendance.absent')->firstOrFail()->variables())
        ->toBe(['parent_name', 'student_name']);
});

it('rejects invalid SMS template keys before storing content', function (): void {
    $admin = smsGatewayTestAdmin(PermissionName::UpdateSystemSettings);

    $this->actingAs($admin)
        ->post(route('admin.communications.sms-templates.store'), [
            'name' => 'Invalid Key',
            'key' => 'Attendance Alert',
            'body' => 'Hello {{ student_name }}.',
        ])
        ->assertInvalid(['key']);

    expect(SmsTemplate::query()->exists())->toBeFalse();
});

it('updates and deletes SMS templates independently', function (): void {
    $template = createSmsTemplateForTest('Attendance Alert', 'attendance.absent', 'Hello {{ student_name }}.');
    $admin = smsGatewayTestAdmin(PermissionName::UpdateSystemSettings);

    $this->actingAs($admin)
        ->put(route('admin.communications.sms-templates.update', $template), [
            'name' => 'Attendance Reminder',
            'key' => 'attendance.reminder',
            'body' => 'Hello {{ student_name }}, please contact the school.',
        ])
        ->assertRedirect();

    expect($template->fresh()->name)->toBe('Attendance Reminder')
        ->and($template->fresh()->variables())->toBe(['student_name']);

    $this->actingAs($admin)
        ->delete(route('admin.communications.sms-templates.destroy', $template))
        ->assertRedirect();

    $this->assertModelMissing($template);
});

it('renders SMS template placeholders and rejects missing values', function (): void {
    createSmsTemplateForTest(
        'Attendance Alert',
        'attendance.absent',
        'Hello {{ parent_name }}, {{ student_name }} was marked absent.',
    );
    $templates = app(SmsTemplateService::class);

    expect($templates->render('attendance.absent', [
        'parent_name' => 'Ada',
        'student_name' => 'Sam',
    ]))->toBe('Hello Ada, Sam was marked absent.');

    expect(fn (): string => $templates->render('attendance.absent', ['parent_name' => 'Ada']))
        ->toThrow(
            SmsTemplateVariablesMissingException::class,
            'The SMS template [attendance.absent] requires values for: student_name.',
        );
});

it('reports when application code requests an unknown SMS template key', function (): void {
    expect(fn (): string => app(SmsTemplateService::class)->render('unknown.template', []))
        ->toThrow(SmsTemplateNotFoundException::class, 'The SMS template [unknown.template] could not be found.');
});

it('sends a rendered template through the default enabled gateway', function (): void {
    createSmsGatewayForTest('Talksasa Production', SmsGatewayProvider::Talksasa, talksasaGatewayCredentials());
    createSmsTemplateForTest(
        'Attendance Alert',
        'attendance.absent',
        'Hello {{ parent_name }}, {{ student_name }} was marked absent.',
    );
    Http::fake([
        'https://bulksms.talksasa.com/api/v3/sms/send' => Http::response([
            'status' => 'success',
            'data' => ['message_id' => 'template-message-1'],
        ]),
    ]);

    app(SmsSender::class)->sendTemplate(
        '+254700000001',
        'attendance.absent',
        ['parent_name' => 'Ada', 'student_name' => 'Sam'],
    );

    Http::assertSent(fn (Request $request): bool => $request->url() === 'https://bulksms.talksasa.com/api/v3/sms/send'
        && $request->data()['message'] === 'Hello Ada, Sam was marked absent.');
});

it('sends a scheduled batch through Talksasa using its documented bearer JSON API', function (): void {
    createSmsGatewayForTest('Talksasa Production', SmsGatewayProvider::Talksasa, talksasaGatewayCredentials());
    Http::fake([
        'https://bulksms.talksasa.com/api/v3/sms/send' => Http::response([
            'status' => 'success',
            'data' => ['message_id' => 'talksasa-message-1'],
        ]),
    ]);

    $result = resolve(SmsSender::class)->sendSms(
        ['+254700000001', '+254700000002'],
        'School is closed today.',
        scheduledAt: new DateTimeImmutable('2027-01-03T08:30:00+00:00'),
        dltTemplateId: 'school-closure-template',
    );

    Http::assertSent(fn (Request $request): bool => $request->url() === 'https://bulksms.talksasa.com/api/v3/sms/send'
        && $request->method() === 'POST'
        && $request->hasHeader('Authorization', 'Bearer talksasa-token-private')
        && $request->hasHeader('Accept', 'application/json')
        && $request->data() === [
            'recipient' => '+254700000001,+254700000002',
            'sender_id' => 'Campus',
            'type' => 'plain',
            'message' => 'School is closed today.',
            'schedule_time' => '2027-01-03 08:30',
            'dlt_template_id' => 'school-closure-template',
        ]);

    expect($result->gatewayName)->toBe('Talksasa Production')
        ->and($result->provider)->toBe(SmsGatewayProvider::Talksasa)
        ->and($result->responses[0]['data']['message_id'])->toBe('talksasa-message-1');
});

it('sends a Twilio message with account authentication and form parameters', function (): void {
    createSmsGatewayForTest(
        'Twilio Production',
        SmsGatewayProvider::Twilio,
        ['account_sid' => 'AC123', 'auth_token' => 'twilio-secret', 'from' => '+15550000000'],
    );
    Http::fake([
        'https://api.twilio.com/2010-04-01/Accounts/AC123/Messages.json' => Http::response([
            'sid' => 'SM123',
            'status' => 'queued',
        ], 201),
    ]);

    resolve(SmsSender::class)->sendSms('+254700000001', 'Welcome to school.');

    Http::assertSent(fn (Request $request): bool => $request->url() === 'https://api.twilio.com/2010-04-01/Accounts/AC123/Messages.json'
        && $request->method() === 'POST'
        && $request->hasHeader('Authorization', 'Basic '.base64_encode('AC123:twilio-secret'))
        && $request->data() === [
            'To' => '+254700000001',
            'From' => '+15550000000',
            'Body' => 'Welcome to school.',
        ]);
});

it('sends a Nexmo message through the Vonage SMS API', function (): void {
    createSmsGatewayForTest(
        'Nexmo Production',
        SmsGatewayProvider::Nexmo,
        ['api_key' => 'nexmo-key', 'api_secret' => 'nexmo-secret', 'from' => 'School'],
    );
    Http::fake([
        'https://rest.nexmo.com/sms/json' => Http::response([
            'message-count' => '1',
            'messages' => [[
                'message-id' => 'vonage-message-1',
                'status' => '0',
            ]],
        ]),
    ]);

    resolve(SmsSender::class)->sendSms('+254700000001', 'Welcome to school.');

    Http::assertSent(fn (Request $request): bool => $request->url() === 'https://rest.nexmo.com/sms/json'
        && $request->method() === 'POST'
        && $request->hasHeader('Authorization', 'Basic '.base64_encode('nexmo-key:nexmo-secret'))
        && $request->data() === [
            'from' => 'School',
            'to' => '+254700000001',
            'text' => 'Welcome to school.',
        ]);
});

it('rejects a Talksasa response with an error status', function (): void {
    createSmsGatewayForTest('School Talksasa', SmsGatewayProvider::Talksasa, talksasaGatewayCredentials());
    Http::fake([
        'https://bulksms.talksasa.com/api/v3/sms/send' => Http::response([
            'status' => 'error',
            'message' => 'Invalid sender id.',
        ]),
    ]);

    expect(fn (): mixed => resolve(SmsSender::class)->sendSms('+254700000001', 'Hello.'))
        ->toThrow(SmsGatewayRejectedException::class, 'The SMS gateway [School Talksasa] rejected the send request.');
});

it('rejects a Vonage SMS response with a nonzero message status', function (): void {
    createSmsGatewayForTest(
        'Nexmo Production',
        SmsGatewayProvider::Nexmo,
        ['api_key' => 'nexmo-key', 'api_secret' => 'nexmo-secret', 'from' => 'School'],
    );
    Http::fake([
        'https://rest.nexmo.com/sms/json' => Http::response([
            'message-count' => '1',
            'messages' => [['status' => '29']],
        ]),
    ]);

    expect(fn (): mixed => resolve(SmsSender::class)->sendSms('+254700000001', 'Hello.'))
        ->toThrow(SmsGatewayRejectedException::class, 'The SMS gateway [Nexmo Production] rejected the send request.');
});

it('requires an enabled gateway before sending SMS', function (): void {
    expect(fn (): mixed => resolve(SmsSender::class)->sendSms('+254700000001', 'Hello.'))
        ->toThrow(SmsGatewayNotConfiguredException::class);
});
