<?php

declare(strict_types=1);

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Support\Facades\Bus;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use Modules\Admin\Services\ModuleManager;
use Modules\Auth\Models\User;
use Modules\Communications\Contracts\EmailSender;
use Modules\Communications\Enums\EmailEncryption;
use Modules\Communications\Exceptions\EmailGatewayNotConfiguredException;
use Modules\Communications\Jobs\SendEmailThroughGateway;
use Modules\Communications\Models\EmailGateway;
use Modules\Communications\Services\Email\EmailService;
use Modules\Role\Database\Seeders\RolesAndPermissionsSeeder;
use Modules\Role\Enums\PermissionName;
use Spatie\Permission\Models\Permission;

final class EmailGatewayTestMailable extends Mailable
{
    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Gateway test email');
    }

    public function content(): Content
    {
        return new Content(htmlString: '<p>Gateway test body</p>');
    }
}

final class QueueableEmailGatewayTestMailable extends Mailable implements ShouldQueue
{
    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Queued gateway test email');
    }

    public function content(): Content
    {
        return new Content(htmlString: '<p>Queued gateway test body</p>');
    }
}

beforeEach(function (): void {
    $this->seed(RolesAndPermissionsSeeder::class);
});

function emailGatewayTestAdmin(PermissionName ...$permissions): User
{
    $user = User::factory()->create(['email_verified_at' => now()]);

    foreach ($permissions as $permission) {
        $user->givePermissionTo(Permission::findOrCreate($permission->value, 'web'));
    }

    return $user;
}

function emailGatewayPayload(string $name = 'Primary SMTP'): array
{
    return [
        'name' => $name,
        'host' => 'smtp.example.com',
        'port' => 587,
        'encryption' => EmailEncryption::StartTls->value,
        'username' => 'mailer@example.com',
        'password' => 'smtp-password-private',
        'from_address' => 'notifications@example.com',
        'from_name' => 'Example Notifications',
        'is_enabled' => true,
        'is_default' => true,
    ];
}

function createEmailGatewayForTest(
    string $name,
    bool $isDefault = true,
    bool $isEnabled = true,
    EmailEncryption $encryption = EmailEncryption::StartTls,
): EmailGateway {
    return EmailGateway::query()->create([
        ...emailGatewayPayload($name),
        'encryption' => $encryption,
        'port' => $encryption === EmailEncryption::Ssl ? 465 : 587,
        'is_default' => $isDefault,
        'is_enabled' => $isEnabled,
    ]);
}

it('redirects guests to sign in before exposing email gateway settings', function (): void {
    $this->get('/admin/communications/email-gateways')
        ->assertRedirect('/login');
});

it('lists email gateways without returning saved passwords', function (): void {
    $gateway = createEmailGatewayForTest('School SMTP');
    $viewer = emailGatewayTestAdmin(PermissionName::ViewSystemSettings);

    $this->withoutVite()
        ->actingAs($viewer)
        ->get(route('admin.communications.email-gateways.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->component('Communications/EmailGateways/Index', false)
            ->where('emailGateways.0.id', $gateway->getKey())
            ->where('emailGateways.0.host', 'smtp.example.com')
            ->where('emailGateways.0.passwordConfigured', true)
            ->missing('emailGateways.0.password')
        )
        ->assertDontSee('smtp-password-private');
});

it('forbids users without settings permissions from viewing email gateways', function (): void {
    $user = User::factory()->create(['email_verified_at' => now()]);

    $this->actingAs($user)
        ->get('/admin/communications/email-gateways')
        ->assertForbidden();
});

it('shows the email gateway sidebar link to users with settings view access', function (): void {
    $navigation = resolve(ModuleManager::class)->adminSidebarNavigation();
    $communicationsGroup = collect($navigation)->firstWhere('module', 'Communications');
    $emailGatewayLink = collect($communicationsGroup['items'])->firstWhere('title', 'Email Gateways');

    expect($emailGatewayLink['permission'] ?? null)->toBe('settings.view')
        ->and($emailGatewayLink['href'] ?? null)->toBe('/admin/communications/email-gateways');
});

it('forbids users without settings update access from creating email gateways', function (): void {
    $user = User::factory()->create(['email_verified_at' => now()]);

    $this->actingAs($user)
        ->post('/admin/communications/email-gateways', emailGatewayPayload())
        ->assertForbidden();

    expect(EmailGateway::query()->exists())->toBeFalse();
});

it('creates encrypted SMTP settings and replaces the previous default', function (): void {
    $existingDefault = createEmailGatewayForTest('Backup SMTP');
    $admin = emailGatewayTestAdmin(PermissionName::UpdateSystemSettings);

    $response = $this->actingAs($admin)
        ->post(route('admin.communications.email-gateways.store'), emailGatewayPayload());

    $response->assertRedirect();
    $this->assertDatabaseHas('email_gateways', [
        'name' => 'Primary SMTP',
        'host' => 'smtp.example.com',
        'port' => 587,
        'encryption' => 'starttls',
        'is_enabled' => true,
        'is_default' => true,
    ]);

    $gateway = EmailGateway::query()->where('name', 'Primary SMTP')->firstOrFail();
    $encryptedPassword = DB::table('email_gateways')->where('id', $gateway->getKey())->value('password');

    expect($gateway->password)->toBe('smtp-password-private')
        ->and($encryptedPassword)->not->toBe('smtp-password-private')
        ->and($existingDefault->fresh()->is_default)->toBeFalse();
});

it('rejects invalid SMTP encryption before storing gateway settings', function (): void {
    $admin = emailGatewayTestAdmin(PermissionName::UpdateSystemSettings);
    $payload = emailGatewayPayload();
    $payload['encryption'] = 'unlisted';

    $this->actingAs($admin)
        ->post(route('admin.communications.email-gateways.store'), $payload)
        ->assertInvalid(['encryption']);

    expect(EmailGateway::query()->exists())->toBeFalse();
});

it('does not persist unvalidated keys from the settings form', function (): void {
    $admin = emailGatewayTestAdmin(PermissionName::UpdateSystemSettings);
    $payload = emailGatewayPayload();
    $payload['unexpected_secret'] = 'must-not-be-saved';

    $this->actingAs($admin)
        ->post(route('admin.communications.email-gateways.store'), $payload)
        ->assertRedirect();

    expect(EmailGateway::query()->firstOrFail()->getAttributes())
        ->not->toHaveKey('unexpected_secret');
});

it('requires SMTP username and password together', function (): void {
    $admin = emailGatewayTestAdmin(PermissionName::UpdateSystemSettings);
    $payload = emailGatewayPayload();
    $payload['password'] = '';

    $this->actingAs($admin)
        ->post(route('admin.communications.email-gateways.store'), $payload)
        ->assertInvalid(['password']);

    expect(EmailGateway::query()->exists())->toBeFalse();
});

it('keeps the existing SMTP password when the password field is left blank on update', function (): void {
    $gateway = createEmailGatewayForTest('School SMTP');
    $admin = emailGatewayTestAdmin(PermissionName::UpdateSystemSettings);
    $payload = emailGatewayPayload('Updated SMTP');
    $payload['password'] = '';
    $payload['encryption'] = EmailEncryption::Ssl->value;
    $payload['port'] = 465;

    $this->actingAs($admin)
        ->put(route('admin.communications.email-gateways.update', $gateway), $payload)
        ->assertRedirect();

    expect($gateway->fresh()->name)->toBe('Updated SMTP')
        ->and($gateway->fresh()->password)->toBe('smtp-password-private')
        ->and($gateway->fresh()->encryption)->toBe(EmailEncryption::Ssl)
        ->and($gateway->fresh()->port)->toBe(465);
});

it('promotes an enabled gateway when the current default is deleted', function (): void {
    $default = createEmailGatewayForTest('Default SMTP');
    $replacement = createEmailGatewayForTest('Backup SMTP', false);
    $admin = emailGatewayTestAdmin(PermissionName::UpdateSystemSettings);

    $this->actingAs($admin)
        ->delete(route('admin.communications.email-gateways.destroy', $default))
        ->assertRedirect();

    $this->assertModelMissing($default);
    expect($replacement->fresh()->is_default)->toBeTrue();
});

it('sends an existing Laravel mailable through the enabled default SMTP gateway', function (): void {
    $gateway = createEmailGatewayForTest('Production SMTP');
    Mail::fake();

    resolve(EmailSender::class)->sendEmail('person@example.com', new EmailGatewayTestMailable);

    Mail::assertSent(EmailGatewayTestMailable::class, fn (EmailGatewayTestMailable $mailable): bool => $mailable->hasTo('person@example.com'));

    expect(config('mail.mailers.communications_email_gateway_'.$gateway->getKey()))
        ->toMatchArray([
            'transport' => 'smtp',
            'scheme' => 'smtp',
            'host' => 'smtp.example.com',
            'port' => 587,
            'username' => 'mailer@example.com',
            'password' => 'smtp-password-private',
            'from' => [
                'address' => 'notifications@example.com',
                'name' => 'Example Notifications',
            ],
        ]);
});

it('sends through a named SSL gateway using implicit TLS', function (): void {
    createEmailGatewayForTest('Primary SMTP');
    $sslGateway = createEmailGatewayForTest(
        'Secure Backup SMTP',
        false,
        true,
        EmailEncryption::Ssl,
    );
    Mail::fake();

    resolve(EmailSender::class)->sendEmail(
        'person@example.com',
        new EmailGatewayTestMailable,
        'Secure Backup SMTP',
    );

    Mail::assertSent(EmailGatewayTestMailable::class);

    expect(config('mail.mailers.communications_email_gateway_'.$sslGateway->getKey()))
        ->toMatchArray([
            'scheme' => 'smtps',
            'port' => 465,
            'auto_tls' => true,
            'require_tls' => false,
        ]);
});

it('disables opportunistic TLS only when unencrypted SMTP is selected', function (): void {
    $gateway = createEmailGatewayForTest(
        'Relay SMTP',
        true,
        true,
        EmailEncryption::None,
    );
    Mail::fake();

    resolve(EmailSender::class)->sendEmail('person@example.com', new EmailGatewayTestMailable);

    Mail::assertSent(EmailGatewayTestMailable::class);

    expect(config('mail.mailers.communications_email_gateway_'.$gateway->getKey()))
        ->toMatchArray([
            'scheme' => 'smtp',
            'auto_tls' => false,
            'require_tls' => false,
        ]);
});

it('queues queueable mailables with the selected gateway after database commit', function (): void {
    $gateway = createEmailGatewayForTest('Production SMTP');
    Bus::fake();

    resolve(EmailSender::class)->sendEmail('person@example.com', new QueueableEmailGatewayTestMailable);

    Bus::assertDispatched(SendEmailThroughGateway::class, fn (SendEmailThroughGateway $job): bool => $job->emailGatewayId === $gateway->getKey()
        && $job->recipients === ['person@example.com']
        && $job->mailable instanceof QueueableEmailGatewayTestMailable
        && $job->afterCommit === true
    );
});

it('reloads the selected gateway to send a queued mailable', function (): void {
    $gateway = createEmailGatewayForTest('Production SMTP');
    Mail::fake();

    (new SendEmailThroughGateway(
        $gateway->getKey(),
        ['person@example.com'],
        new QueueableEmailGatewayTestMailable,
    ))->handle(resolve(EmailService::class));

    Mail::assertSent(QueueableEmailGatewayTestMailable::class, fn (QueueableEmailGatewayTestMailable $mailable): bool => $mailable->hasTo('person@example.com'));
});

it('requires an enabled email gateway before sending', function (): void {
    expect(fn (): mixed => resolve(EmailSender::class)->sendEmail(
        'person@example.com',
        new EmailGatewayTestMailable,
    ))->toThrow(EmailGatewayNotConfiguredException::class);
});
