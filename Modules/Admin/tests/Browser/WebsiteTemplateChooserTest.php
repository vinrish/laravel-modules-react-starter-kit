<?php

declare(strict_types=1);

use Modules\Admin\Models\SystemSetting;
use Modules\Auth\Models\User;
use Modules\Role\Database\Seeders\RolesAndPermissionsSeeder;
use Modules\Role\Enums\RoleName;

it('previews and applies each website template while keeping manual editing available', function (): void {
    $this->seed(RolesAndPermissionsSeeder::class);

    $admin = User::factory()->create([
        'email' => 'website-admin@example.test',
        'password' => bcrypt('password123'),
        'email_verified_at' => now(),
    ]);
    $admin->assignRole(RoleName::Admin->value);
    SystemSetting::set('contact_email', 'office@example.test', 'website', 'string');
    SystemSetting::set('contact_phone', '+1 555 0109', 'website', 'string');

    $website = visit('/login')
        ->fill('email', 'website-admin@example.test')
        ->fill('password', 'password123')
        ->click('Log in')
        ->navigate('/admin/website')
        ->waitForEvent('networkidle')
        ->assertNoJavaScriptErrors()
        ->assertSee('Organize pages yourself')
        ->assertSee('Choose a template')
        ->click('Choose a template')
        ->waitForEvent('networkidle')
        ->assertNoJavaScriptErrors()
        ->assertSee('Software development company')
        ->assertSee('School')
        ->assertSee('Accounting software')
        ->assertSee('Microfinance')
        ->assertSee('Hospital')
        ->click('Organize pages myself')
        ->assertSee('Build your website pages')
        ->click('Choose a template');

    $templates = [
        [
            'id' => 'software-development',
            'name' => 'Software development company',
            'organization' => 'Northstar Digital',
            'home_title' => 'Make your next big idea work in the real world.',
            'page_count' => 4,
        ],
        [
            'id' => 'school',
            'name' => 'School',
            'organization' => 'Evergreen Academy',
            'home_title' => 'Every learner deserves room to flourish.',
            'page_count' => 5,
        ],
        [
            'id' => 'accounting-software',
            'name' => 'Accounting software',
            'organization' => 'Ledgerly',
            'home_title' => 'Know where your business stands.',
            'page_count' => 5,
        ],
        [
            'id' => 'microfinance',
            'name' => 'Microfinance',
            'organization' => 'Haven Community Finance',
            'home_title' => 'Make room for your next step.',
            'page_count' => 5,
        ],
        [
            'id' => 'hospital',
            'name' => 'Hospital',
            'organization' => 'Harborview Health',
            'home_title' => 'Care begins with listening.',
            'page_count' => 5,
        ],
    ];

    foreach ($templates as $index => $template) {
        $website
            ->click('@website-template-preview-'.$template['id'])
            ->assertSee($template['organization'])
            ->assertSee($template['home_title']);

        if ($template['id'] === 'school') {
            $website
                ->click('Academics')
                ->assertSee('Strong foundations. Wider horizons.')
                ->click('Home')
                ->assertSee($template['home_title']);
        }

        $website
            ->click('Use this template')
            ->assertSee('Replace the current pages with '.$template['name'].'?')
            ->click('Confirm and apply')
            ->assertSee($template['name'].' is now an editable draft.')
            ->assertScript("document.getElementById('contact-email')?.value === 'office@example.test'")
            ->assertScript("document.getElementById('contact-phone')?.value === '+1 555 0109'")
            ->click('Save website changes')
            ->assertNoJavaScriptErrors();

        $savedWebsite = SystemSetting::getWebsiteSettings();

        expect($savedWebsite['site_name'])->toBe($template['organization'])
            ->and($savedWebsite['contact_email'])->toBe('office@example.test')
            ->and($savedWebsite['contact_phone'])->toBe('+1 555 0109')
            ->and($savedWebsite['pages'])->toHaveCount($template['page_count'])
            ->and($savedWebsite['pages'][0]['title'])->toBe($template['home_title']);

        if ($index < count($templates) - 1) {
            $website->click('Choose a template');
        }
    }
});
