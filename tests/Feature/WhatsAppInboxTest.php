<?php

declare(strict_types=1);

use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;
use Modules\Auth\Models\User;
use Modules\Communications\Models\WhatsAppGateway;
use Modules\Communications\Models\WhatsAppIncomingMessage;
use Modules\Communications\Models\WhatsAppOutgoingMessage;
use Modules\Role\Database\Seeders\RolesAndPermissionsSeeder;
use Modules\Role\Enums\PermissionName;
use Spatie\Permission\Models\Permission;

beforeEach(function (): void {
    $this->seed(RolesAndPermissionsSeeder::class);
});

function whatsAppInboxAdmin(PermissionName ...$permissions): User
{
    $user = User::factory()->create(['email_verified_at' => now()]);

    foreach ($permissions as $permission) {
        $user->givePermissionTo(Permission::findOrCreate($permission->value, 'web'));
    }

    return $user;
}

function whatsAppInboxGateway(bool $enabled = true): WhatsAppGateway
{
    return WhatsAppGateway::query()->create([
        'name' => 'Inbox Gateway',
        'phone_number_id' => '123456789012345',
        'access_token' => 'inbox-access-token',
        'app_secret' => 'inbox-app-secret',
        'webhook_verify_token' => 'inbox-verify-token',
        'is_enabled' => $enabled,
        'is_default' => true,
    ]);
}

function whatsAppInboxIncomingMessage(
    WhatsAppGateway $gateway,
    string $messageId,
    string $senderId = '254700000001',
    string $text = 'Hello from the customer.',
): WhatsAppIncomingMessage {
    return WhatsAppIncomingMessage::query()->create([
        'whatsapp_gateway_id' => $gateway->getKey(),
        'message_id' => $messageId,
        'sender_id' => $senderId,
        'sender_name' => 'Amina',
        'type' => 'text',
        'text' => $text,
        'payload' => ['type' => 'text', 'text' => ['body' => $text]],
        'message_at' => now(),
    ]);
}

it('redirects guests to sign in before showing the WhatsApp inbox', function (): void {
    $this->get('/admin/communications/whatsapp-inbox')
        ->assertRedirect('/login');
});

it('shows conversations with merged inbound and outbound message history', function (): void {
    $gateway = whatsAppInboxGateway();
    whatsAppInboxIncomingMessage($gateway, 'wamid.INBOX001');
    whatsAppInboxIncomingMessage($gateway, 'wamid.INBOX002', text: 'Can you help me?');
    WhatsAppOutgoingMessage::query()->create([
        'whatsapp_gateway_id' => $gateway->getKey(),
        'message_id' => 'wamid.INBOXREPLY',
        'recipient_id' => '254700000001',
        'text' => 'Yes, we can help.',
        'message_at' => now()->addMinute(),
    ]);
    $viewer = whatsAppInboxAdmin(PermissionName::ViewSystemSettings);
    config()->set('inertia.ssr.enabled', false);

    $this->withoutVite()
        ->actingAs($viewer)
        ->get(route('admin.communications.whatsapp-inbox.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->component('Communications/WhatsAppInbox/Index', false)
            ->has('conversations', 1)
            ->where('conversations.0.senderId', '254700000001')
            ->where('conversations.0.senderName', 'Amina')
            ->where('conversations.0.preview', 'Yes, we can help.')
            ->where('selectedConversation.gatewayName', 'Inbox Gateway')
            ->has('messages', 3)
            ->where('messages.1.text', 'Can you help me?')
            ->where('messages.2.direction', 'outbound')
            ->where('messages.2.text', 'Yes, we can help.')
        );
});

it('forbids users without view permission from opening the WhatsApp inbox', function (): void {
    $viewer = whatsAppInboxAdmin();

    $this->actingAs($viewer)
        ->get('/admin/communications/whatsapp-inbox')
        ->assertForbidden();
});

it('sends and records a reply through the selected WhatsApp gateway', function (): void {
    $gateway = whatsAppInboxGateway();
    whatsAppInboxIncomingMessage($gateway, 'wamid.INBOX003');
    $admin = whatsAppInboxAdmin(PermissionName::UpdateSystemSettings);
    $conversationUrl = route('admin.communications.whatsapp-inbox.index', [
        'gateway_id' => $gateway->getKey(),
        'sender_id' => '254700000001',
    ]);
    Http::preventStrayRequests();
    Http::fake([
        'https://graph.facebook.com/v25.0/123456789012345/messages' => Http::response([
            'messages' => [['id' => 'wamid.OUTBOUND001']],
        ]),
    ]);

    $this->actingAs($admin)
        ->withHeader('referer', $conversationUrl)
        ->post(route('admin.communications.whatsapp-inbox.reply'), [
            'gateway_id' => $gateway->getKey(),
            'recipient_id' => '254700000001',
            'message' => 'We can help with that.',
        ])
        ->assertRedirect($conversationUrl);

    Http::assertSent(fn (Request $request): bool => $request->data()['to'] === '254700000001'
        && $request->data()['text']['body'] === 'We can help with that.');

    $this->assertDatabaseHas('whatsapp_outgoing_messages', [
        'whatsapp_gateway_id' => $gateway->getKey(),
        'message_id' => 'wamid.OUTBOUND001',
        'recipient_id' => '254700000001',
        'text' => 'We can help with that.',
    ]);
});

it('does not send a reply to a recipient without a conversation on the chosen gateway', function (): void {
    $gateway = whatsAppInboxGateway();
    $admin = whatsAppInboxAdmin(PermissionName::UpdateSystemSettings);
    Http::preventStrayRequests();

    $this->actingAs($admin)
        ->post(route('admin.communications.whatsapp-inbox.reply'), [
            'gateway_id' => $gateway->getKey(),
            'recipient_id' => '254700000099',
            'message' => 'This should not be sent.',
        ])
        ->assertSessionHasErrors('recipient_id');

    $this->assertDatabaseCount('whatsapp_outgoing_messages', 0);
});

it('does not send a reply through a disabled WhatsApp gateway', function (): void {
    $gateway = whatsAppInboxGateway(enabled: false);
    whatsAppInboxIncomingMessage($gateway, 'wamid.INBOXDISABLED');
    $admin = whatsAppInboxAdmin(PermissionName::UpdateSystemSettings);
    Http::preventStrayRequests();

    $this->actingAs($admin)
        ->post(route('admin.communications.whatsapp-inbox.reply'), [
            'gateway_id' => $gateway->getKey(),
            'recipient_id' => '254700000001',
            'message' => 'This should not be sent.',
        ])
        ->assertSessionHasErrors('gateway_id');

    $this->assertDatabaseCount('whatsapp_outgoing_messages', 0);
});

it('does not record a reply rejected by the WhatsApp provider', function (): void {
    $gateway = whatsAppInboxGateway();
    whatsAppInboxIncomingMessage($gateway, 'wamid.INBOXREJECTED');
    $admin = whatsAppInboxAdmin(PermissionName::UpdateSystemSettings);
    Http::preventStrayRequests();
    Http::fake([
        'https://graph.facebook.com/v25.0/123456789012345/messages' => Http::response([], 400),
    ]);

    $this->actingAs($admin)
        ->post(route('admin.communications.whatsapp-inbox.reply'), [
            'gateway_id' => $gateway->getKey(),
            'recipient_id' => '254700000001',
            'message' => 'This provider will reject.',
        ])
        ->assertSessionHasErrors('message');

    $this->assertDatabaseCount('whatsapp_outgoing_messages', 0);
});

it('forbids users without update permission from replying in the WhatsApp inbox', function (): void {
    $gateway = whatsAppInboxGateway();
    whatsAppInboxIncomingMessage($gateway, 'wamid.INBOX004');
    $viewer = whatsAppInboxAdmin(PermissionName::ViewSystemSettings);
    Http::preventStrayRequests();

    $this->actingAs($viewer)
        ->post(route('admin.communications.whatsapp-inbox.reply'), [
            'gateway_id' => $gateway->getKey(),
            'recipient_id' => '254700000001',
            'message' => 'Not authorized.',
        ])
        ->assertForbidden();

    $this->assertDatabaseCount('whatsapp_outgoing_messages', 0);
});
