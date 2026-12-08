<?php

declare(strict_types=1);

use Inertia\Testing\AssertableInertia as Assert;
use Modules\Admin\Models\SystemSetting;

beforeEach(function (): void {
    $this->withoutVite();
    config(['inertia.ssr.enabled' => false]);
});

it('renders a public landing page with safe default content', function (): void {
    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->component('LandingPage/Page', false)
            ->where('website.site_name', 'CampusFlow')
            ->where('website.page.title', 'Make room for what matters.')
            ->where('website.navigation.0.label', 'Home')
            ->missing('settings.ip_whitelist_enabled')
        );
});

it('renders each public information page', function (string $path, string $component): void {
    $this->get($path)
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->component('LandingPage/Page', false)
            ->where('website.page.slug', $component)
        );
})->with([
    'features' => ['/features', 'features'],
    'about' => ['/about', 'about'],
    'contact' => ['/contact', 'contact'],
]);

it('shares stored page and section images with public pages', function (): void {
    $pages = SystemSetting::getWebsiteSettings()['pages'];
    $pages[0]['image_url'] = '/storage/website/campus.jpg';
    $pages[0]['image_alt'] = 'Campus';
    $pages[0]['sections'][0]['image_url'] = 'https://images.example.com/students.png';
    $pages[0]['sections'][0]['image_alt'] = 'Students';
    SystemSetting::set(SystemSetting::WEBSITE_PAGES_KEY, $pages, 'website', 'json');

    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->where('website.page.image_url', '/storage/website/campus.jpg')
            ->where('website.page.image_alt', 'Campus')
            ->where('website.page.sections.0.image_url', 'https://images.example.com/students.png')
            ->where('website.page.sections.0.image_alt', 'Students')
        );

    $this->get('/features')
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->where('website.page.slug', 'features')
            ->missing('website.page.image_url')
        );
});

it('returns not found for an unknown custom website page', function (): void {
    $this->get('/pages/does-not-exist')->assertNotFound();
});

it('shares the selected application theme with public pages', function (): void {
    SystemSetting::set('theme_color', 'violet', 'appearance', 'string');

    $this->get('/')
        ->assertInertia(fn (Assert $page): Assert => $page
            ->where('settings.theme_color', 'violet')
        );
});
