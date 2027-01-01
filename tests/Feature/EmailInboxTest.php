<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use Modules\Auth\Models\User;
use Modules\Communications\Enums\EmailEncryption;
use Modules\Communications\Mail\EmailTemplateMailable;
use Modules\Communications\Models\EmailGateway;
use Modules\Communications\Models\EmailInboxMessage;
use Modules\Communications\Services\Email\EmailWebhookService;
use Modules\Role\Database\Seeders\RolesAndPermissionsSeeder;
use Modules\Role\Enums\PermissionName;
use Spatie\Permission\Models\Permission;

beforeEach(function (): void {
    $this->seed(RolesAndPermissionsSeeder::class);
});

function emailInboxTestAdmin(PermissionName ...$permissions): User
{
    $user = User::factory()->create(['email_verified_at' => now()]);

    foreach ($permissions as $permission) {
        $user->givePermissionTo(Permission::findOrCreate($permission->value, 'web'));
    }

    return $user;
}

function createEmailInboxGateway(): EmailGateway
{
    return EmailGateway::query()->create([
        'name' => 'Inbox SMTP',
        'host' => 'smtp.example.com',
        'port' => 587,
        'encryption' => EmailEncryption::StartTls,
        'username' => 'mailer@example.com',
        'password' => 'mail-secret',
        'from_address' => 'notifications@example.com',
        'from_name' => 'School Notices',
        'is_enabled' => true,
        'is_default' => true,
    ]);
}

it('receives and deduplicates common inbound email webhook messages', function (): void {
    $gateway = createEmailInboxGateway();
    $payload = [
        'From' => 'Amina Example <amina@example.net>',
        'To' => 'notifications@example.com',
        'Subject' => 'Attendance question',
        'TextBody' => 'Please send the attendance record.',
        'MessageID' => 'inbound-email-001',
    ];
    $url = resolve(EmailWebhookService::class)->webhookUrl($gateway);

    $this->postJson($url, $payload)->assertNoContent();
    $this->postJson($url, $payload)->assertNoContent();

    $this->assertDatabaseCount('email_inbox_messages', 1);
    $this->assertDatabaseHas('email_inbox_messages', [
        'email_gateway_id' => $gateway->getKey(),
        'provider_message_id' => 'inbound-email-001',
        'contact_email' => 'amina@example.net',
        'sender_email' => 'amina@example.net',
        'subject' => 'Attendance question',
        'body' => 'Please send the attendance record.',
        'direction' => 'inbound',
    ]);
});

it('rejects email callbacks with an invalid token and stores no message', function (): void {
    $gateway = createEmailInboxGateway();
    $url = route('webhooks.email.receive', [
        'emailGateway' => $gateway->getKey(),
        'token' => str_repeat('0', 64),
    ]);

    $this->postJson($url, [
        'from' => 'amina@example.net',
        'text' => 'Hello',
    ])->assertForbidden();

    $this->assertDatabaseCount('email_inbox_messages', 0);
});

it('rejects malformed inbound email payloads', function (): void {
    $gateway = createEmailInboxGateway();
    $url = resolve(EmailWebhookService::class)->webhookUrl($gateway);

    $this->postJson($url, [
        'from' => 'not-an-email',
        'text' => 'Hello',
    ])->assertUnprocessable();

    $this->assertDatabaseCount('email_inbox_messages', 0);
});

it('shows inbound email threads and gateway callback URLs to settings viewers', function (): void {
    $gateway = createEmailInboxGateway();
    $url = resolve(EmailWebhookService::class)->webhookUrl($gateway);
    $this->postJson($url, [
        'from' => 'Amina Example <amina@example.net>',
        'subject' => 'Attendance question',
        'text' => 'Please send the attendance record.',
        'message_id' => 'inbound-email-002',
    ])->assertNoContent();
    $viewer = emailInboxTestAdmin(PermissionName::ViewSystemSettings);
    config()->set('inertia.ssr.enabled', false);

    $this->withoutVite()
        ->actingAs($viewer)
        ->get(route('admin.communications.email-inbox.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->component('Communications/EmailInbox/Index', false)
            ->has('conversations', 1)
            ->where('conversations.0.contactEmail', 'amina@example.net')
            ->where('conversations.0.subject', 'Attendance question')
            ->where('selectedConversation.gatewayName', 'Inbox SMTP')
            ->where('messages.0.direction', 'inbound')
            ->where('messages.0.text', 'Please send the attendance record.')
            ->where('gateways.0.webhookUrl', $url)
        );
});

it('forbids users without settings permission from viewing email conversations', function (): void {
    $viewer = emailInboxTestAdmin();

    $this->actingAs($viewer)
        ->get(route('admin.communications.email-inbox.index'))
        ->assertForbidden();
});

it('sends and records an email reply for an existing conversation', function (): void {
    $gateway = createEmailInboxGateway();
    EmailInboxMessage::query()->create([
        'email_gateway_id' => $gateway->getKey(),
        'message_id' => 'inbound-message-id',
        'provider_message_id' => 'provider-message-id',
        'contact_email' => 'amina@example.net',
        'sender_email' => 'amina@example.net',
        'recipient_email' => $gateway->from_address,
        'sender_name' => 'Amina Example',
        'subject' => 'Attendance question',
        'body' => 'Please send the attendance record.',
        'direction' => 'inbound',
        'message_at' => now(),
    ]);
    $admin = emailInboxTestAdmin(PermissionName::UpdateSystemSettings);
    Mail::fake();

    $this->actingAs($admin)
        ->post(route('admin.communications.email-inbox.reply'), [
            'gateway_id' => $gateway->getKey(),
            'contact_email' => 'amina@example.net',
            'message' => 'Here is <script>alert("x")</script> the requested information.',
        ])
        ->assertRedirect();

    Mail::assertSent(EmailTemplateMailable::class, function (EmailTemplateMailable $mailable): bool {
        expect($mailable->render())
            ->toContain('&lt;script&gt;')
            ->not->toContain('<script>');

        return $mailable->hasTo('amina@example.net');
    });
    $this->assertDatabaseHas('email_inbox_messages', [
        'email_gateway_id' => $gateway->getKey(),
        'contact_email' => 'amina@example.net',
        'subject' => 'Re: Attendance question',
        'body' => 'Here is <script>alert("x")</script> the requested information.',
        'direction' => 'outbound',
    ]);
});

it('does not send email to a contact without an existing conversation', function (): void {
    $gateway = createEmailInboxGateway();
    $admin = emailInboxTestAdmin(PermissionName::UpdateSystemSettings);
    Mail::fake();

    $this->actingAs($admin)
        ->post(route('admin.communications.email-inbox.reply'), [
            'gateway_id' => $gateway->getKey(),
            'contact_email' => 'unknown@example.net',
            'message' => 'This should not be sent.',
        ])
        ->assertRedirect()
        ->assertSessionHasErrors('message');

    Mail::assertNothingOutgoing();
    $this->assertDatabaseCount('email_inbox_messages', 0);
});

it('forbids users without update permission from replying to email conversations', function (): void {
    $gateway = createEmailInboxGateway();
    $viewer = emailInboxTestAdmin(PermissionName::ViewSystemSettings);

    $this->actingAs($viewer)
        ->post(route('admin.communications.email-inbox.reply'), [
            'gateway_id' => $gateway->getKey(),
            'contact_email' => 'amina@example.net',
            'message' => 'A reply',
        ])
        ->assertForbidden();

    $this->assertDatabaseCount('email_inbox_messages', 0);
});
