<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use Modules\Admin\Services\ModuleManager;
use Modules\Auth\Models\User;
use Modules\Communications\Contracts\EmailSender;
use Modules\Communications\Enums\EmailEncryption;
use Modules\Communications\Exceptions\EmailTemplateNotFoundException;
use Modules\Communications\Exceptions\EmailTemplateVariablesMissingException;
use Modules\Communications\Mail\EmailTemplateMailable;
use Modules\Communications\Models\EmailGateway;
use Modules\Communications\Models\EmailTemplate;
use Modules\Communications\Services\Email\EmailTemplateService;
use Modules\Role\Database\Seeders\RolesAndPermissionsSeeder;
use Modules\Role\Enums\PermissionName;
use Spatie\Permission\Models\Permission;

beforeEach(function (): void {
    $this->seed(RolesAndPermissionsSeeder::class);
});

function emailTemplateTestAdmin(PermissionName ...$permissions): User
{
    $user = User::factory()->create(['email_verified_at' => now()]);

    foreach ($permissions as $permission) {
        $user->givePermissionTo(Permission::findOrCreate($permission->value, 'web'));
    }

    return $user;
}

function createEmailTemplateForTest(string $name, string $key, string $subject, string $body): EmailTemplate
{
    return EmailTemplate::query()->create([
        'name' => $name,
        'key' => $key,
        'subject' => $subject,
        'body' => $body,
    ]);
}

function createEmailTemplateGatewayForTest(): EmailGateway
{
    return EmailGateway::query()->create([
        'name' => 'Template SMTP',
        'host' => 'smtp.example.com',
        'port' => 587,
        'encryption' => EmailEncryption::StartTls,
        'username' => 'mailer@example.com',
        'password' => 'smtp-password-private',
        'from_address' => 'notifications@example.com',
        'from_name' => 'Example Notifications',
        'is_enabled' => true,
        'is_default' => true,
    ]);
}

it('redirects guests to sign in before exposing email templates', function (): void {
    $this->get('/admin/communications/email-templates')
        ->assertRedirect('/login');
});

it('lists email templates and their placeholders for settings viewers', function (): void {
    $template = createEmailTemplateForTest(
        'Welcome email',
        'accounts.welcome',
        'Welcome, {{ first_name }}',
        '<p>Hello {{ first_name }}.</p>',
    );
    $viewer = emailTemplateTestAdmin(PermissionName::ViewSystemSettings);
    config()->set('inertia.ssr.enabled', false);

    $this->withoutVite()
        ->actingAs($viewer)
        ->get(route('admin.communications.email-templates.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->component('Communications/EmailTemplates/Index', false)
            ->where('templates.0.id', $template->getKey())
            ->where('templates.0.key', 'accounts.welcome')
            ->where('templates.0.variables', ['first_name'])
        );
});

it('adds an email templates link to communications navigation', function (): void {
    $navigation = resolve(ModuleManager::class)->adminSidebarNavigation();
    $communicationsGroup = collect($navigation)->firstWhere('module', 'Communications');
    $emailTemplateLink = collect($communicationsGroup['items'])->firstWhere('title', 'Email Templates');

    expect($emailTemplateLink['permission'] ?? null)->toBe('settings.view')
        ->and($emailTemplateLink['href'] ?? null)->toBe('/admin/communications/email-templates');
});

it('forbids users without settings permissions from creating email templates', function (): void {
    $user = User::factory()->create(['email_verified_at' => now()]);

    $this->actingAs($user)
        ->post(route('admin.communications.email-templates.store'), [
            'name' => 'Welcome email',
            'key' => 'accounts.welcome',
            'subject' => 'Welcome, {{ first_name }}',
            'body' => '<p>Hello {{ first_name }}.</p>',
        ])
        ->assertForbidden();

    expect(EmailTemplate::query()->exists())->toBeFalse();
});

it('creates reusable email templates without requiring a gateway configuration', function (): void {
    $admin = emailTemplateTestAdmin(PermissionName::UpdateSystemSettings);

    $this->actingAs($admin)
        ->post(route('admin.communications.email-templates.store'), [
            'name' => 'Welcome email',
            'key' => 'accounts.welcome',
            'subject' => 'Welcome, {{ first_name }}',
            'body' => '<p>Hello {{ first_name }}.</p>',
        ])
        ->assertRedirect();

    $this->assertDatabaseHas('email_templates', [
        'name' => 'Welcome email',
        'key' => 'accounts.welcome',
        'subject' => 'Welcome, {{ first_name }}',
    ]);

    expect(EmailGateway::query()->exists())->toBeFalse()
        ->and(EmailTemplate::query()->where('key', 'accounts.welcome')->firstOrFail()->variables())
        ->toBe(['first_name']);
});

it('rejects invalid email template keys before storing content', function (): void {
    $admin = emailTemplateTestAdmin(PermissionName::UpdateSystemSettings);

    $this->actingAs($admin)
        ->post(route('admin.communications.email-templates.store'), [
            'name' => 'Invalid key',
            'key' => 'Welcome Email',
            'subject' => 'Welcome',
            'body' => '<p>Hello.</p>',
        ])
        ->assertInvalid(['key']);

    expect(EmailTemplate::query()->exists())->toBeFalse();
});

it('updates and deletes email templates independently of gateways', function (): void {
    $template = createEmailTemplateForTest(
        'Welcome email',
        'accounts.welcome',
        'Welcome {{ first_name }}',
        '<p>Hello {{ first_name }}.</p>',
    );
    $admin = emailTemplateTestAdmin(PermissionName::UpdateSystemSettings);

    $this->actingAs($admin)
        ->put(route('admin.communications.email-templates.update', $template), [
            'name' => 'Account created email',
            'key' => 'accounts.created',
            'subject' => 'Your account is ready, {{ first_name }}',
            'body' => '<p>Welcome {{ first_name }}.</p>',
        ])
        ->assertRedirect();

    expect($template->fresh()->name)->toBe('Account created email')
        ->and($template->fresh()->variables())->toBe(['first_name']);

    $this->actingAs($admin)
        ->delete(route('admin.communications.email-templates.destroy', $template))
        ->assertRedirect();

    $this->assertModelMissing($template);
    expect(EmailGateway::query()->exists())->toBeFalse();
});

it('sends an email template through the configured gateway and escapes body values', function (): void {
    $gateway = createEmailTemplateGatewayForTest();
    createEmailTemplateForTest(
        'Welcome email',
        'accounts.welcome',
        'Welcome {{ first_name }}',
        '<p>Hello {{ first_name }}: {{ supplied_text }}</p>',
    );
    Mail::fake();

    resolve(EmailSender::class)->sendTemplate(
        'person@example.com',
        'accounts.welcome',
        [
            'first_name' => 'Alice',
            'supplied_text' => '<img src=x onerror=alert(1)>',
        ],
    );

    Mail::assertSent(EmailTemplateMailable::class, function (EmailTemplateMailable $mailable): bool {
        $renderedHtml = $mailable->render();

        return $mailable->hasTo('person@example.com')
            && $mailable->hasSubject('Welcome Alice')
            && str_contains($renderedHtml, '&lt;img src=x onerror=alert(1)&gt;')
            && ! str_contains($renderedHtml, '<img src=x onerror=alert(1)>');
    });

    expect(config('mail.mailers.communications_email_gateway_'.$gateway->getKey()))
        ->toMatchArray([
            'transport' => 'smtp',
            'host' => 'smtp.example.com',
            'port' => 587,
        ]);
});

it('rejects attempts to send an email template with missing values', function (): void {
    createEmailTemplateGatewayForTest();
    createEmailTemplateForTest(
        'Welcome email',
        'accounts.welcome',
        'Welcome {{ first_name }}',
        '<p>Hello {{ first_name }}.</p>',
    );
    Mail::fake();

    expect(fn (): mixed => resolve(EmailSender::class)->sendTemplate(
        'person@example.com',
        'accounts.welcome',
        [],
    ))->toThrow(EmailTemplateVariablesMissingException::class, 'first_name');

    Mail::assertNothingOutgoing();
});

it('throws a not found exception when an application requests an unknown email template', function (): void {
    expect(fn (): mixed => app(EmailTemplateService::class)->render('accounts.missing', []))
        ->toThrow(EmailTemplateNotFoundException::class, 'accounts.missing');
});
