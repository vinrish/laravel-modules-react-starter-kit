<?php

declare(strict_types=1);

use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;
use Modules\Auth\Models\User;
use Modules\Communications\Enums\SmsGatewayProvider;
use Modules\Communications\Models\SmsGateway;
use Modules\Communications\Models\SmsInboxMessage;
use Modules\Communications\Services\Sms\SmsWebhookService;
use Modules\Role\Database\Seeders\RolesAndPermissionsSeeder;
use Modules\Role\Enums\PermissionName;
use Spatie\Permission\Models\Permission;

beforeEach(function (): void {
    $this->seed(RolesAndPermissionsSeeder::class);
});

function smsInboxTestAdmin(PermissionName ...$permissions): User
{
    $user = User::factory()->create(['email_verified_at' => now()]);

    foreach ($permissions as $permission) {
        $user->givePermissionTo(Permission::findOrCreate($permission->value, 'web'));
    }

    return $user;
}

function createSmsInboxGateway(
    SmsGatewayProvider $provider = SmsGatewayProvider::Twilio,
    bool $enabled = true,
): SmsGateway {
    $credentials = match ($provider) {
        SmsGatewayProvider::Twilio => [
            'account_sid' => 'AC123',
            'auth_token' => 'twilio-secret',
            'from' => '+15550000000',
        ],
        SmsGatewayProvider::Nexmo => [
            'api_key' => 'nexmo-key',
            'api_secret' => 'nexmo-secret',
            'from' => 'School',
        ],
        SmsGatewayProvider::Talksasa => [
            'api_token' => 'talksasa-token',
            'sender_id' => 'Campus',
        ],
    };

    return SmsGateway::query()->create([
        'name' => 'Inbox '.$provider->label(),
        'provider' => $provider,
        'credentials' => $credentials,
        'is_enabled' => $enabled,
        'is_default' => true,
    ]);
}

it('receives and deduplicates Twilio inbound SMS callbacks', function (): void {
    $gateway = createSmsInboxGateway();
    $payload = [
        'From' => '+254700000001',
        'To' => '+15550000000',
        'Body' => 'Please call me back.',
        'MessageSid' => 'SM-INBOUND-001',
    ];
    $url = resolve(SmsWebhookService::class)->webhookUrl($gateway);

    $this->postJson($url, $payload)->assertNoContent();
    $this->postJson($url, $payload)->assertNoContent();

    $this->assertDatabaseCount('sms_inbox_messages', 1);
    $this->assertDatabaseHas('sms_inbox_messages', [
        'sms_gateway_id' => $gateway->getKey(),
        'provider_message_id' => 'SM-INBOUND-001',
        'contact_number' => '+254700000001',
        'recipient_number' => '+15550000000',
        'body' => 'Please call me back.',
        'direction' => 'inbound',
    ]);
});

it('accepts Vonage inbound SMS callback fields', function (): void {
    $gateway = createSmsInboxGateway(SmsGatewayProvider::Nexmo);
    $url = resolve(SmsWebhookService::class)->webhookUrl($gateway);

    $this->postJson($url, [
        'msisdn' => '254700000002',
        'to' => 'School',
        'text' => 'A Vonage inbound message.',
        'messageId' => 'VONAGE-INBOUND-001',
    ])->assertNoContent();

    $this->assertDatabaseHas('sms_inbox_messages', [
        'sms_gateway_id' => $gateway->getKey(),
        'provider_message_id' => 'VONAGE-INBOUND-001',
        'contact_number' => '254700000002',
        'body' => 'A Vonage inbound message.',
    ]);
});

it('accepts normalized inbound SMS payloads for TalkSasa', function (): void {
    $gateway = createSmsInboxGateway(SmsGatewayProvider::Talksasa);
    $url = resolve(SmsWebhookService::class)->webhookUrl($gateway);

    $this->postJson($url, [
        'from' => '+254700000003',
        'to' => 'Campus',
        'message' => 'A TalkSasa inbound message.',
        'message_id' => 'TALKSASA-INBOUND-001',
    ])->assertNoContent();

    $this->assertDatabaseHas('sms_inbox_messages', [
        'sms_gateway_id' => $gateway->getKey(),
        'provider_message_id' => 'TALKSASA-INBOUND-001',
        'contact_number' => '+254700000003',
        'recipient_number' => 'Campus',
        'body' => 'A TalkSasa inbound message.',
    ]);
});

it('rejects SMS callbacks with an invalid token and stores no message', function (): void {
    $gateway = createSmsInboxGateway();
    $url = route('webhooks.sms.receive', [
        'smsGateway' => $gateway->getKey(),
        'token' => str_repeat('0', 64),
    ]);

    $this->postJson($url, [
        'From' => '+254700000001',
        'To' => '+15550000000',
        'Body' => 'Hello',
    ])->assertForbidden();

    $this->assertDatabaseCount('sms_inbox_messages', 0);
});

it('shows SMS conversations and authenticated callback URLs to settings viewers', function (): void {
    $gateway = createSmsInboxGateway();
    $url = resolve(SmsWebhookService::class)->webhookUrl($gateway);
    $this->postJson($url, [
        'From' => '+254700000001',
        'To' => '+15550000000',
        'Body' => 'Hello from a parent.',
        'MessageSid' => 'SM-INBOUND-002',
    ])->assertNoContent();
    $viewer = smsInboxTestAdmin(PermissionName::ViewSystemSettings);
    config()->set('inertia.ssr.enabled', false);

    $this->withoutVite()
        ->actingAs($viewer)
        ->get(route('admin.communications.sms-inbox.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->component('Communications/SmsInbox/Index', false)
            ->has('conversations', 1)
            ->where('conversations.0.contactNumber', '+254700000001')
            ->where('selectedConversation.gatewayName', 'Inbox Twilio')
            ->where('messages.0.text', 'Hello from a parent.')
            ->where('gateways.0.webhookUrl', $url)
        );
});

it('forbids users without settings permission from viewing SMS conversations', function (): void {
    $viewer = smsInboxTestAdmin();

    $this->actingAs($viewer)
        ->get(route('admin.communications.sms-inbox.index'))
        ->assertForbidden();
});

it('sends and records an SMS reply through its selected gateway', function (): void {
    $gateway = createSmsInboxGateway();
    SmsInboxMessage::query()->create([
        'sms_gateway_id' => $gateway->getKey(),
        'message_id' => 'inbound-sms-message-id',
        'provider_message_id' => 'SM-INBOUND-003',
        'contact_number' => '+254700000001',
        'sender_number' => '+254700000001',
        'recipient_number' => '+15550000000',
        'body' => 'Can you help me?',
        'direction' => 'inbound',
        'message_at' => now(),
    ]);
    $admin = smsInboxTestAdmin(PermissionName::UpdateSystemSettings);
    Http::fake([
        'https://api.twilio.com/2010-04-01/Accounts/AC123/Messages.json' => Http::response([
            'sid' => 'SM-OUTBOUND-001',
            'status' => 'queued',
        ], 201),
    ]);

    $this->actingAs($admin)
        ->post(route('admin.communications.sms-inbox.reply'), [
            'gateway_id' => $gateway->getKey(),
            'contact_number' => '+254700000001',
            'message' => 'Yes, we can help.',
        ])
        ->assertRedirect();

    Http::assertSent(fn (Request $request): bool => $request->url() === 'https://api.twilio.com/2010-04-01/Accounts/AC123/Messages.json'
        && $request->data()['Body'] === 'Yes, we can help.');
    $this->assertDatabaseHas('sms_inbox_messages', [
        'sms_gateway_id' => $gateway->getKey(),
        'contact_number' => '+254700000001',
        'body' => 'Yes, we can help.',
        'direction' => 'outbound',
    ]);
});

it('does not send an SMS to a number without an existing conversation', function (): void {
    $gateway = createSmsInboxGateway();
    $admin = smsInboxTestAdmin(PermissionName::UpdateSystemSettings);
    Http::fake();

    $this->actingAs($admin)
        ->post(route('admin.communications.sms-inbox.reply'), [
            'gateway_id' => $gateway->getKey(),
            'contact_number' => '+254700000099',
            'message' => 'This should not be sent.',
        ])
        ->assertRedirect()
        ->assertSessionHasErrors('message');

    Http::assertNothingSent();
    $this->assertDatabaseCount('sms_inbox_messages', 0);
});

it('forbids users without update permission from replying to SMS conversations', function (): void {
    $gateway = createSmsInboxGateway();
    $viewer = smsInboxTestAdmin(PermissionName::ViewSystemSettings);

    $this->actingAs($viewer)
        ->post(route('admin.communications.sms-inbox.reply'), [
            'gateway_id' => $gateway->getKey(),
            'contact_number' => '+254700000001',
            'message' => 'A reply',
        ])
        ->assertForbidden();

    $this->assertDatabaseCount('sms_inbox_messages', 0);
});
