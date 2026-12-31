<?php

declare(strict_types=1);

namespace Modules\Admin\Tests\Feature;

use Illuminate\Contracts\Routing\ResponseFactory;
use Illuminate\Http\Response;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Modules\Admin\Models\SystemSetting;
use Modules\Admin\Models\WhitelistedIp;
use Modules\Auth\Models\User;
use Modules\Role\Database\Seeders\RolesAndPermissionsSeeder;
use Modules\Role\Enums\RoleName;

/**
 * @return array<string, mixed>
 */
function websiteUpdatePayload(): array
{
    $page = static fn (string $slug, string $label, string $title): array => [
        'slug' => $slug,
        'label' => $label,
        'eyebrow' => $label,
        'title' => $title,
        'description' => "A page about {$label}.",
        'body' => "Learn more about {$label}.",
        'sections' => [
            ['title' => "Why {$label}", 'body' => "A closer look at {$label}."],
        ],
        'cta_label' => 'Explore more',
        'cta_url' => '/features',
        'show_in_navigation' => true,
    ];

    return [
        'site_name' => 'Northstar Academy',
        'site_tagline' => 'A brighter way to learn',
        'contact_email' => 'hello@northstar.example',
        'contact_phone' => '+1 555 0100',
        'pages' => [
            $page('home', 'Home', 'Learning starts with belonging.'),
            $page('features', 'Platform', 'One campus, in sync.'),
            $page('about', 'Our story', 'Built around people.'),
            $page('contact', 'Contact', 'Let’s build a better school day.'),
            $page('campus-life', 'Campus life', 'A day in the life of our campus.'),
        ],
    ];
}

beforeEach(function (): void {
    $this->seed(RolesAndPermissionsSeeder::class);
    $this->admin = User::factory()->create(['email_verified_at' => now()]);
    $this->admin->assignRole(RoleName::Admin->value);
});

test('unauthenticated users are redirected from system settings to login', function (): void {
    $response = $this->get('/admin/settings');

    $response->assertRedirect('/login');
});

test('non-admin users are forbidden from system settings', function (): void {
    $teacher = User::factory()->create(['email_verified_at' => now()]);
    $teacher->assignRole(RoleName::Teacher->value);

    $response = $this->actingAs($teacher)->get('/admin/settings');

    $response->assertForbidden();
});

test('visiting /settings redirects authenticated admin to /admin/settings', function (): void {
    $response = $this->actingAs($this->admin)->get('/settings');

    $response->assertRedirect(route('admin.settings.index'));
});

test('admin can view system settings index with settings, ips, and options', function (): void {
    $this->withoutVite();

    WhitelistedIp::query()->create([
        'ip_address' => '192.168.1.50',
        'label' => 'Primary Gateway',
        'is_active' => true,
    ]);

    $response = $this->actingAs($this->admin)->get(route('admin.settings.index'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page): Assert => $page
        ->component('Admin/Settings/Index', false)
        ->has('settings')
        ->has('whitelistedIps.data')
        ->has('stats')
        ->has('languages')
        ->has('timezones')
        ->has('currentIp')
        ->has('filters')
        ->missing('settings.site_name')
        ->missing('settings.website_pages')
        ->where('stats.total_ips', 1)
        ->where('stats.active_ips', 1)
    );
});

test('admin can update theme and appearance settings', function (): void {
    $response = $this->actingAs($this->admin)->post(route('admin.settings.update'), [
        'theme' => 'dark',
        'theme_color' => 'emerald',
        'theme_design' => 'materialize',
        'theme_skin' => 'bordered',
    ]);

    $response->assertRedirect();
    $response->assertSessionHas('success');

    expect(SystemSetting::get('theme'))->toBe('dark')
        ->and(SystemSetting::get('theme_color'))->toBe('emerald')
        ->and(SystemSetting::get('theme_design'))->toBe('materialize')
        ->and(SystemSetting::get('theme_skin'))->toBe('bordered');

    $this->withoutVite();
    $pageResponse = $this->actingAs($this->admin)->get(route('admin.settings.index'));
    $pageResponse->assertInertia(fn (Assert $page): Assert => $page
        ->where('settings.theme', 'dark')
        ->where('settings.theme_color', 'emerald')
        ->where('settings.theme_design', 'materialize')
        ->where('settings.theme_skin', 'bordered')
    );
});

test('admin can select a shared authentication page layout', function (): void {
    $this->actingAs($this->admin)
        ->post(route('admin.settings.update'), [
            'auth_layout' => 'split',
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    expect(SystemSetting::get('auth_layout'))->toBe('split');

    $this->actingAs($this->admin)
        ->get(route('admin.settings.index'))
        ->assertInertia(fn (Assert $page): Assert => $page
            ->where('settings.auth_layout', 'split')
        );
});

test('admin can enable and disable Google sign-in', function (): void {
    $this->actingAs($this->admin)
        ->post(route('admin.settings.update'), [
            'google_login_enabled' => true,
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    expect(SystemSetting::get('google_login_enabled'))->toBeTrue();

    $this->withoutVite();
    $this->actingAs($this->admin)
        ->get(route('admin.settings.index'))
        ->assertInertia(fn (Assert $page): Assert => $page
            ->where('settings.google_login_enabled', true)
        );

    $this->actingAs($this->admin)
        ->post(route('admin.settings.update'), [
            'google_login_enabled' => false,
        ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    expect(SystemSetting::get('google_login_enabled'))->toBeFalse();
});

test('Google sign-in setting rejects non-boolean values', function (): void {
    $this->actingAs($this->admin)
        ->post(route('admin.settings.update'), [
            'google_login_enabled' => 'enabled',
        ])
        ->assertSessionHasErrors('google_login_enabled');

    expect(SystemSetting::get('google_login_enabled'))->toBeFalse();
});

test('authentication layout settings reject unknown variants', function (): void {
    $this->actingAs($this->admin)
        ->post(route('admin.settings.update'), [
            'auth_layout' => '<script>alert(1)</script>',
        ])
        ->assertSessionHasErrors('auth_layout');

    expect(SystemSetting::get('auth_layout'))->toBe('centered');
});

test('admin can select the screenshot-inspired authentication layouts', function (): void {
    foreach (['split-editorial', 'split-midnight'] as $authLayout) {
        $this->actingAs($this->admin)
            ->post(route('admin.settings.update'), [
                'auth_layout' => $authLayout,
            ])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        expect(SystemSetting::get('auth_layout'))->toBe($authLayout);
    }
});

test('admin can save professional theme presets', function (): void {
    foreach (['catppuccin-mocha', 'nord', 'graphite', 'rosewood', 'teal', 'emerald', 'workplace'] as $themeDesign) {
        $this->actingAs($this->admin)
            ->post(route('admin.settings.update'), [
                'theme_design' => $themeDesign,
            ])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        expect(SystemSetting::get('theme_design'))->toBe($themeDesign);
    }
});

test('admin can save a theme design with light and dark custom palettes', function (): void {
    $customization = [
        'light' => [
            'background' => '#F5F7FF',
            'foreground' => '#172033',
            'surface' => '#FFFFFF',
            'surface_foreground' => '#172033',
            'border' => '#D7DEEB',
            'sidebar' => '#EAF0FF',
            'sidebar_foreground' => '#27395C',
            'navbar' => '#DDE8FF',
            'navbar_foreground' => '#1E3A8A',
        ],
        'dark' => [
            'background' => '#111827',
            'foreground' => '#E5EAF3',
            'surface' => '#1B2638',
            'surface_foreground' => '#E5EAF3',
            'border' => '#35445C',
            'sidebar' => '#17243A',
            'sidebar_foreground' => '#E5EAF3',
            'navbar' => '#1A2841',
            'navbar_foreground' => '#E5EAF3',
        ],
    ];

    $this->actingAs($this->admin)
        ->post(route('admin.settings.update'), [
            'theme_design' => 'custom',
            'theme_customization' => $customization,
        ])
        ->assertRedirect();

    expect(SystemSetting::get('theme_design'))->toBe('custom')
        ->and(SystemSetting::get('theme_customization'))->toBe($customization);

    $this->withoutVite();
    $this->actingAs($this->admin)
        ->get(route('admin.settings.index'))
        ->assertInertia(fn (Assert $page): Assert => $page
            ->where('settings.theme_design', 'custom')
            ->where('settings.theme_customization.light.navbar', '#DDE8FF')
            ->where('settings.theme_customization.dark.sidebar', '#17243A')
        );
});

test('theme design rejects unknown presets and unsafe custom colors', function (): void {
    $this->actingAs($this->admin)
        ->post(route('admin.settings.update'), [
            'theme_design' => 'untrusted-preset',
            'theme_skin' => 'untrusted-skin',
            'theme_customization' => [
                'light' => [
                    'background' => 'url(javascript:alert(1))',
                ],
            ],
        ])
        ->assertSessionHasErrors([
            'theme_design',
            'theme_skin',
            'theme_customization.light.background',
        ]);

    expect(SystemSetting::get('theme_design'))->toBe('classic')
        ->and(SystemSetting::get('theme_skin'))->toBe('default')
        ->and(SystemSetting::get('theme_customization'))->toBe([]);
});

test('admin can update language and localization settings', function (): void {
    $response = $this->actingAs($this->admin)->post(route('admin.settings.update'), [
        'language' => 'fr',
        'fallback_language' => 'en',
        'timezone' => 'Europe/Paris',
        'date_format' => 'DD/MM/YYYY',
        'time_format' => '24h',
    ]);

    $response->assertRedirect();
    $response->assertSessionHas('success');

    expect(SystemSetting::get('language'))->toBe('fr')
        ->and(SystemSetting::get('timezone'))->toBe('Europe/Paris')
        ->and(SystemSetting::get('date_format'))->toBe('DD/MM/YYYY')
        ->and(SystemSetting::get('time_format'))->toBe('24h');
});

test('admin can configure the module sidebar order', function (): void {
    $moduleOrder = ['UserManagement', 'LandingPage', 'Admin', 'AuditTrails'];

    $this->actingAs($this->admin)
        ->post(route('admin.settings.update'), [
            'module_sidebar_order' => $moduleOrder,
        ])
        ->assertRedirect();

    expect(SystemSetting::get('module_sidebar_order'))->toBe($moduleOrder);

    $this->withoutVite();
    $this->actingAs($this->admin)
        ->get(route('admin.settings.index'))
        ->assertInertia(fn (Assert $page): Assert => $page
            ->where('sidebarModules.0.name', 'UserManagement')
            ->where('sidebarModules.0.heading', 'User Management')
            ->where('sidebarModules.1.name', 'LandingPage')
            ->where('sidebarModules.2.name', 'Admin')
            ->where('sidebarModules.3.name', 'AuditTrails')
            ->where('module_sidebar_order.0', 'UserManagement')
            ->where('module_sidebar_order.1', 'LandingPage')
            ->where('module_sidebar_order.2', 'Admin')
            ->where('module_sidebar_order.3', 'AuditTrails')
            ->where('module_navigation.0.heading', 'Website')
            ->where('module_navigation.1.heading', 'Activity')
        );
});

test('admin can customize sidebar appearance and navigation placement', function (): void {
    $sectionOrder = ['role:roles', 'dashboard'];
    $itemOrder = ['role-roles', 'role-permissions'];

    $this->actingAs($this->admin)
        ->post(route('admin.settings.update'), [
            'sidebar_theme' => 'midnight',
            'sidebar_layout' => 'floating',
            'sidebar_position' => 'right',
            'sidebar_font_size' => 'compact',
            'sidebar_content_divider' => false,
            'sidebar_section_order' => $sectionOrder,
            'sidebar_item_order' => $itemOrder,
        ])
        ->assertRedirect();

    expect(SystemSetting::get('sidebar_theme'))->toBe('midnight')
        ->and(SystemSetting::get('sidebar_layout'))->toBe('floating')
        ->and(SystemSetting::get('sidebar_position'))->toBe('right')
        ->and(SystemSetting::get('sidebar_font_size'))->toBe('compact')
        ->and(SystemSetting::get('sidebar_content_divider'))->toBeFalse()
        ->and(SystemSetting::get('sidebar_section_order'))->toBe($sectionOrder)
        ->and(SystemSetting::get('sidebar_item_order'))->toBe($itemOrder);

    $this->withoutVite();
    $this->actingAs($this->admin)
        ->get(route('admin.settings.index'))
        ->assertInertia(fn (Assert $page): Assert => $page
            ->where('settings.sidebar_theme', 'midnight')
            ->where('settings.sidebar_layout', 'floating')
            ->where('settings.sidebar_position', 'right')
            ->where('settings.sidebar_font_size', 'compact')
            ->where('settings.sidebar_content_divider', false)
            ->where('sidebarNavigation.0.id', 'role:roles')
            ->where('sidebarNavigation.0.module', 'UserManagement')
            ->where('sidebarNavigation.0.heading', 'User Management')
            ->where('sidebarNavigation.1.id', 'dashboard')
            ->where('sidebarNavigation.0.items.0.id', 'role-roles')
            ->where('sidebarNavigation.0.items.0.href', '/roles')
            ->where('sidebarNavigation.0.items.1.id', 'role-permissions')
            ->where('sidebarNavigation.0.items.1.href', '/permissions')
            ->where('sidebarNavigation.0.items.2.id', 'user-management-users')
            ->where('sidebarNavigation.0.items.2.href', '/admin/users')
            ->where('sidebar_navigation.0.id', 'role:roles')
            ->where('sidebar_navigation.1.id', 'dashboard')
        );
});

test('admin can customize navbar appearance and navigation placement', function (): void {
    $itemOrder = ['roles', 'admin-dashboard', 'permissions', 'home', 'create-role'];

    $this->actingAs($this->admin)
        ->post(route('admin.settings.update'), [
            'sidebar_theme' => 'island',
            'navbar_theme' => 'aura',
            'navbar_layout' => 'floating',
            'navbar_position' => 'bottom',
            'navbar_behavior' => 'fixed',
            'navbar_density' => 'compact',
            'navbar_item_order' => $itemOrder,
        ])
        ->assertRedirect();

    expect(SystemSetting::get('sidebar_theme'))->toBe('island')
        ->and(SystemSetting::get('navbar_theme'))->toBe('aura')
        ->and(SystemSetting::get('navbar_layout'))->toBe('floating')
        ->and(SystemSetting::get('navbar_position'))->toBe('bottom')
        ->and(SystemSetting::get('navbar_behavior'))->toBe('fixed')
        ->and(SystemSetting::get('navbar_density'))->toBe('compact')
        ->and(SystemSetting::get('navbar_item_order'))->toBe($itemOrder);

    $this->withoutVite();
    $this->actingAs($this->admin)
        ->get(route('admin.settings.index'))
        ->assertInertia(fn (Assert $page): Assert => $page
            ->where('settings.navbar_theme', 'aura')
            ->where('settings.navbar_layout', 'floating')
            ->where('settings.navbar_position', 'bottom')
            ->where('settings.navbar_behavior', 'fixed')
            ->where('settings.navbar_density', 'compact')
            ->where('settings.navbar_item_order.0', 'roles')
        );
});

test('navbar customization supports automatic positioning behavior', function (): void {
    $this->actingAs($this->admin)
        ->post(route('admin.settings.update'), [
            'navbar_position' => 'bottom',
            'navbar_behavior' => 'automatic',
        ])
        ->assertRedirect();

    expect(SystemSetting::get('navbar_position'))->toBe('bottom')
        ->and(SystemSetting::get('navbar_behavior'))->toBe('automatic');

    $this->withoutVite();
    $this->actingAs($this->admin)
        ->get(route('admin.settings.index'))
        ->assertInertia(fn (Assert $page): Assert => $page
            ->where('settings.navbar_behavior', 'automatic')
        );
});

test('navbar customization rejects unsupported appearance and navigation values', function (): void {
    $this->actingAs($this->admin)
        ->post(route('admin.settings.update'), [
            'navbar_theme' => 'neon',
            'navbar_layout' => 'stacked',
            'navbar_position' => 'left',
            'navbar_behavior' => 'absolute',
            'navbar_density' => 'huge',
            'navbar_item_order' => ['unknown-item', 'roles', 'roles'],
        ])
        ->assertSessionHasErrors([
            'navbar_theme',
            'navbar_layout',
            'navbar_position',
            'navbar_behavior',
            'navbar_density',
            'navbar_item_order.0',
            'navbar_item_order.2',
        ]);

    expect(SystemSetting::get('navbar_theme'))->toBe('default')
        ->and(SystemSetting::get('navbar_item_order'))->toBe([]);
});

test('sidebar customization rejects unsupported appearance and navigation values', function (): void {
    $this->actingAs($this->admin)
        ->post(route('admin.settings.update'), [
            'sidebar_theme' => 'neon',
            'sidebar_layout' => 'stacked',
            'sidebar_position' => 'top',
            'sidebar_font_size' => 'huge',
            'sidebar_content_divider' => 'yes',
            'sidebar_section_order' => ['unknown-section'],
            'sidebar_item_order' => ['unknown-item', 'role-roles', 'role-roles'],
        ])
        ->assertSessionHasErrors([
            'sidebar_theme',
            'sidebar_layout',
            'sidebar_position',
            'sidebar_font_size',
            'sidebar_content_divider',
            'sidebar_section_order.0',
            'sidebar_item_order.0',
            'sidebar_item_order.2',
        ]);

    expect(SystemSetting::get('sidebar_theme'))->toBe('default')
        ->and(SystemSetting::get('sidebar_section_order'))->toBe([])
        ->and(SystemSetting::get('sidebar_item_order'))->toBe([]);
});

test('module sidebar order rejects modules without installed navigation', function (): void {
    $this->actingAs($this->admin)
        ->post(route('admin.settings.update'), [
            'module_sidebar_order' => ['NotInstalled'],
        ])
        ->assertSessionHasErrors('module_sidebar_order.0');

    expect(SystemSetting::get('module_sidebar_order'))->toBe([]);
});

test('module sidebar order rejects duplicate modules', function (): void {
    $this->actingAs($this->admin)
        ->post(route('admin.settings.update'), [
            'module_sidebar_order' => ['AuditTrails', 'AuditTrails'],
        ])
        ->assertSessionHasErrors('module_sidebar_order.1');

    expect(SystemSetting::get('module_sidebar_order'))->toBe([]);
});

test('module sidebar order must be a sequential list', function (): void {
    $this->actingAs($this->admin)
        ->post(route('admin.settings.update'), [
            'module_sidebar_order' => ['first' => 'AuditTrails'],
        ])
        ->assertSessionHasErrors('module_sidebar_order');

    expect(SystemSetting::get('module_sidebar_order'))->toBe([]);
});

test('system settings no longer accepts website content changes', function (): void {
    $response = $this->actingAs($this->admin)->post(route('admin.settings.update'), [
        'site_name' => 'Unmanaged website content',
    ]);

    $response->assertRedirect();

    expect(SystemSetting::get('site_name'))->toBe('CampusFlow');
});

test('admin can open the dedicated website editor', function (): void {
    $this->withoutVite();

    $this->actingAs($this->admin)
        ->get(route('admin.website.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->component('Admin/Website/Index', false)
            ->where('website.site_name', 'CampusFlow')
            ->where('website.pages.0.slug', 'home')
            ->where('website.pages.0.title', 'Make room for what matters.')
        );
});

test('guests are redirected from the website editor to login', function (): void {
    $this->get(route('admin.website.index'))->assertRedirect('/login');
});

test('admin can upload a website image to public storage', function (string $extension): void {
    Storage::fake('public');
    $image = UploadedFile::fake()->image('original.'.$extension);

    $response = $this->actingAs($this->admin)->postJson(route('admin.website.images.store'), [
        'image' => new UploadedFile($image->getPathname(), 'original.'.$extension, null, null, true),
    ])->assertOk();

    $url = $response->json('url');
    expect($url)->toStartWith('/storage/website/')
        ->and($url)->not->toContain('original.'.$extension);
    Storage::disk('public')->assertExists(mb_substr($url, mb_strlen('/storage/')));
})->with(['jpg', 'png', 'webp', 'gif']);

test('website image uploads require an authenticated admin', function (): void {
    Storage::fake('public');

    $this->postJson(route('admin.website.images.store'), [
        'image' => UploadedFile::fake()->image('photo.png'),
    ])->assertUnauthorized();

    $teacher = User::factory()->create(['email_verified_at' => now()]);
    $teacher->assignRole(RoleName::Teacher->value);
    $this->actingAs($teacher)->postJson(route('admin.website.images.store'), [
        'image' => UploadedFile::fake()->image('photo.png'),
    ])->assertForbidden();

    expect(Storage::disk('public')->allFiles('website'))->toBeEmpty();
});

test('website image uploads reject missing, unsafe and oversized files', function (): void {
    Storage::fake('public');
    $this->actingAs($this->admin);
    $spoofedImage = UploadedFile::fake()->createWithContent('image.jpg', 'not an image');

    foreach ([
        null,
        UploadedFile::fake()->createWithContent('image.svg', '<svg xmlns="http://www.w3.org/2000/svg"></svg>'),
        new UploadedFile($spoofedImage->getPathname(), 'image.jpg', 'image/jpeg', null, true),
        UploadedFile::fake()->image('large.png')->size(5121),
    ] as $image) {
        $this->postJson(route('admin.website.images.store'), ['image' => $image])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('image');
    }

    expect(Storage::disk('public')->allFiles('website'))->toBeEmpty();
});

test('website page and section images can be saved alongside older content', function (): void {
    $payload = websiteUpdatePayload();
    $payload['pages'][0]['image_url'] = 'https://images.example.com/campus.jpg';
    $payload['pages'][0]['image_alt'] = 'Campus entrance';
    $payload['pages'][0]['sections'][0]['image_url'] = '/storage/website/section.png';
    $payload['pages'][0]['sections'][0]['image_alt'] = 'Students learning';
    $payload['pages'][1]['image_url'] = null;
    $payload['pages'][1]['image_alt'] = '';

    $this->actingAs($this->admin)
        ->put(route('admin.website.update'), $payload)
        ->assertRedirect(route('admin.website.index'))
        ->assertSessionHasNoErrors();

    $savedPages = SystemSetting::get('website_pages');
    expect($savedPages[0])->toBe($payload['pages'][0])
        ->and($savedPages[1]['image_url'])->toBeNull()
        ->and($savedPages[1]['image_alt'])->toBeNull()
        ->and($savedPages[2])->not->toHaveKey('image_url');
});

test('admin can save an uploaded hero image and content headings with empty page sections', function (): void {
    Storage::fake('public');
    $image = UploadedFile::fake()->image('hero.jpg');

    $uploadResponse = $this->actingAs($this->admin)->postJson(route('admin.website.images.store'), [
        'image' => $image,
    ])->assertOk();
    $imageUrl = $uploadResponse->json('url');

    $payload = websiteUpdatePayload();
    $payload['pages'][0]['image_url'] = $imageUrl;
    $payload['pages'][0]['image_alt'] = 'Students on campus';
    $payload['pages'][0]['body_heading'] = 'Learning, together';
    $payload['pages'][0]['sections_heading'] = 'A better school day';
    $payload['pages'][3]['sections'] = [];

    $this->actingAs($this->admin)
        ->put(route('admin.website.update'), $payload)
        ->assertRedirect(route('admin.website.index'))
        ->assertSessionHasNoErrors();

    $savedPages = SystemSetting::get(SystemSetting::WEBSITE_PAGES_KEY);
    expect($savedPages[0]['image_url'])->toBe($imageUrl)
        ->and($savedPages[0]['body_heading'])->toBe('Learning, together')
        ->and($savedPages[0]['sections_heading'])->toBe('A better school day')
        ->and($savedPages[3]['sections'])->toBe([]);

    $this->withoutVite();
    config(['inertia.ssr.enabled' => false]);
    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->where('website.page.image_url', $imageUrl)
            ->where('website.page.image_alt', 'Students on campus')
            ->where('website.page.body_heading', 'Learning, together')
            ->where('website.page.sections_heading', 'A better school day')
        );
});

test('admin can save and render website section builder styles and list scroll effects', function (): void {
    $payload = websiteUpdatePayload();
    $payload['pages'][1]['sections_theme'] = 'ocean';
    $payload['pages'][1]['sections_layout'] = 'carousel';
    $payload['pages'][1]['sections_animation'] = 'slide';
    $payload['pages'][1]['sections_hover_effect'] = 'scale';
    $payload['pages'][1]['sections_transition'] = 'slow';
    $payload['pages'][1]['sections_component_library'] = 'material-ui';
    $payload['pages'][1]['sections_list_scroll_effect'] = 'none';
    $payload['pages'][1]['additional_section_groups'] = [
        [
            'heading' => 'Learning pathways',
            'theme' => 'forest',
            'layout' => 'list',
            'animation' => 'blur',
            'hover_effect' => 'glow',
            'transition' => 'fast',
            'component_library' => 'built-in',
            'list_scroll_effect' => 'stack-zoom',
            'sections' => [
                [
                    'title' => 'Early learning',
                    'body' => 'A thoughtful start for every student.',
                    'image_url' => '/storage/website/early-learning.jpg',
                    'image_alt' => 'Students learning together',
                ],
            ],
        ],
        [
            'heading' => 'Campus life',
            'theme' => 'violet',
            'sections' => [],
        ],
    ];

    $this->actingAs($this->admin)
        ->put(route('admin.website.update'), $payload)
        ->assertRedirect(route('admin.website.index'))
        ->assertSessionHasNoErrors();

    $savedPages = SystemSetting::get(SystemSetting::WEBSITE_PAGES_KEY);
    expect($savedPages[1]['sections'])->toBe($payload['pages'][1]['sections'])
        ->and($savedPages[1]['sections_theme'])->toBe('ocean')
        ->and($savedPages[1]['sections_layout'])->toBe('carousel')
        ->and($savedPages[1]['sections_animation'])->toBe('slide')
        ->and($savedPages[1]['sections_hover_effect'])->toBe('scale')
        ->and($savedPages[1]['sections_transition'])->toBe('slow')
        ->and($savedPages[1]['sections_component_library'])->toBe('material-ui')
        ->and($savedPages[1]['sections_list_scroll_effect'])->toBe('none')
        ->and($savedPages[1]['additional_section_groups'])->toBe($payload['pages'][1]['additional_section_groups']);

    $this->withoutVite();
    config(['inertia.ssr.enabled' => false]);
    $this->get('/features')
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->where('website.page.sections_theme', 'ocean')
            ->where('website.page.sections_layout', 'carousel')
            ->where('website.page.sections_animation', 'slide')
            ->where('website.page.sections_hover_effect', 'scale')
            ->where('website.page.sections_transition', 'slow')
            ->where('website.page.sections_component_library', 'material-ui')
            ->where('website.page.sections_list_scroll_effect', 'none')
            ->where('website.page.additional_section_groups.0.heading', 'Learning pathways')
            ->where('website.page.additional_section_groups.0.theme', 'forest')
            ->where('website.page.additional_section_groups.0.layout', 'list')
            ->where('website.page.additional_section_groups.0.animation', 'blur')
            ->where('website.page.additional_section_groups.0.hover_effect', 'glow')
            ->where('website.page.additional_section_groups.0.transition', 'fast')
            ->where('website.page.additional_section_groups.0.component_library', 'built-in')
            ->where('website.page.additional_section_groups.0.list_scroll_effect', 'stack-zoom')
            ->where('website.page.additional_section_groups.0.sections.0.image_url', '/storage/website/early-learning.jpg')
            ->where('website.page.additional_section_groups.1.heading', 'Campus life')
            ->where('website.page.additional_section_groups.1.theme', 'violet')
            ->where('website.page.additional_section_groups.1.sections', [])
        );
});

test('admin can save and render customizable website timelines', function (): void {
    $payload = websiteUpdatePayload();
    $payload['pages'][1]['sections_layout'] = 'timeline';
    $payload['pages'][1]['sections_timeline_line_color'] = '#2563eb';
    $payload['pages'][1]['sections_timeline_dot_style'] = 'diamond';
    $payload['pages'][1]['sections_timeline_appearance'] = 'alternating';
    $payload['pages'][1]['sections_exit_animation'] = 'blur';
    $payload['pages'][1]['sections'][0]['timeline_date'] = 'Spring 2024';
    $payload['pages'][1]['additional_section_groups'] = [[
        'heading' => 'Learning milestones',
        'layout' => 'timeline',
        'timeline_line_color' => '#16a34a',
        'timeline_dot_style' => 'ring',
        'timeline_appearance' => 'list',
        'exit_animation' => 'slide',
        'sections' => [[
            'title' => 'First steps',
            'body' => 'Begin the learning journey.',
            'timeline_date' => 'September 2024',
        ]],
    ]];

    $this->actingAs($this->admin)
        ->put(route('admin.website.update'), $payload)
        ->assertRedirect(route('admin.website.index'))
        ->assertSessionHasNoErrors();

    $savedPages = SystemSetting::get(SystemSetting::WEBSITE_PAGES_KEY);
    expect($savedPages[1]['sections_layout'])->toBe('timeline')
        ->and($savedPages[1]['sections_timeline_line_color'])->toBe('#2563eb')
        ->and($savedPages[1]['sections_timeline_dot_style'])->toBe('diamond')
        ->and($savedPages[1]['sections_timeline_appearance'])->toBe('alternating')
        ->and($savedPages[1]['sections_exit_animation'])->toBe('blur')
        ->and($savedPages[1]['sections'][0]['timeline_date'])->toBe('Spring 2024')
        ->and($savedPages[1]['additional_section_groups'][0]['timeline_line_color'])->toBe('#16a34a')
        ->and($savedPages[1]['additional_section_groups'][0]['timeline_dot_style'])->toBe('ring')
        ->and($savedPages[1]['additional_section_groups'][0]['timeline_appearance'])->toBe('list')
        ->and($savedPages[1]['additional_section_groups'][0]['exit_animation'])->toBe('slide')
        ->and($savedPages[1]['additional_section_groups'][0]['sections'][0]['timeline_date'])->toBe('September 2024');

    $this->withoutVite();
    config(['inertia.ssr.enabled' => false]);
    $this->get('/features')
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->where('website.page.sections_layout', 'timeline')
            ->where('website.page.sections_timeline_line_color', '#2563eb')
            ->where('website.page.sections_timeline_dot_style', 'diamond')
            ->where('website.page.sections_timeline_appearance', 'alternating')
            ->where('website.page.sections_exit_animation', 'blur')
            ->where('website.page.sections.0.timeline_date', 'Spring 2024')
            ->where('website.page.additional_section_groups.0.layout', 'timeline')
            ->where('website.page.additional_section_groups.0.timeline_line_color', '#16a34a')
            ->where('website.page.additional_section_groups.0.timeline_dot_style', 'ring')
            ->where('website.page.additional_section_groups.0.timeline_appearance', 'list')
            ->where('website.page.additional_section_groups.0.exit_animation', 'slide')
            ->where('website.page.additional_section_groups.0.sections.0.timeline_date', 'September 2024')
        );
});

test('timeline dates and times are limited in page and group sections', function (): void {
    $payload = websiteUpdatePayload();
    $payload['pages'][0]['sections'][0]['timeline_date'] = str_repeat('a', 81);
    $payload['pages'][1]['additional_section_groups'] = [[
        'heading' => 'Learning milestones',
        'sections' => [[
            'title' => 'First steps',
            'body' => 'Begin the learning journey.',
            'timeline_date' => str_repeat('b', 81),
        ]],
    ]];

    $this->actingAs($this->admin)
        ->put(route('admin.website.update'), $payload)
        ->assertInvalid([
            'pages.0.sections.0.timeline_date' => 'must not be greater than 80 characters',
            'pages.1.additional_section_groups.0.sections.0.timeline_date' => 'must not be greater than 80 characters',
        ]);

    expect(SystemSetting::get(SystemSetting::WEBSITE_PAGES_KEY))->toBe([]);
});

test('section exit animations are limited to supported options', function (): void {
    $payload = websiteUpdatePayload();
    $payload['pages'][0]['sections_exit_animation'] = 'bounce';
    $payload['pages'][1]['additional_section_groups'] = [[
        'heading' => 'Learning milestones',
        'sections' => [],
        'exit_animation' => 'spin',
    ]];

    $this->actingAs($this->admin)
        ->put(route('admin.website.update'), $payload)
        ->assertInvalid([
            'pages.0.sections_exit_animation' => 'is invalid',
            'pages.1.additional_section_groups.0.exit_animation' => 'is invalid',
        ]);

    expect(SystemSetting::get(SystemSetting::WEBSITE_PAGES_KEY))->toBe([]);
});

test('additional website section groups are optional for existing website content', function (): void {
    $payload = websiteUpdatePayload();

    $this->actingAs($this->admin)
        ->put(route('admin.website.update'), $payload)
        ->assertRedirect(route('admin.website.index'))
        ->assertSessionHasNoErrors();

    $savedPages = SystemSetting::get(SystemSetting::WEBSITE_PAGES_KEY);
    expect($savedPages[0])->not->toHaveKey('additional_section_groups')->not->toHaveKey('sections_theme');

    $this->withoutVite();
    config(['inertia.ssr.enabled' => false]);
    $this->get('/features')
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->where('website.page.title', 'One campus, in sync.')
            ->missing('website.page.sections_theme')
            ->missing('website.page.additional_section_groups')
        );
});

test('website section groups reject unknown color themes without saving', function (): void {
    $payload = websiteUpdatePayload();
    $payload['pages'][0]['sections_theme'] = 'chartreuse';
    $payload['pages'][1]['additional_section_groups'] = [[
        'heading' => 'Learning pathways',
        'theme' => 'javascript:alert(1)',
        'sections' => [],
    ]];

    $this->actingAs($this->admin)
        ->put(route('admin.website.update'), $payload)
        ->assertSessionHasErrors([
            'pages.0.sections_theme',
            'pages.1.additional_section_groups.0.theme',
        ]);

    expect(SystemSetting::get(SystemSetting::WEBSITE_PAGES_KEY))->toBe([]);
});

test('website section builder rejects unsupported choices without saving', function (): void {
    $payload = websiteUpdatePayload();
    $payload['pages'][0]['sections_layout'] = 'custom';
    $payload['pages'][0]['sections_animation'] = 'bounce';
    $payload['pages'][0]['sections_hover_effect'] = 'tilt';
    $payload['pages'][0]['sections_transition'] = 'instant';
    $payload['pages'][0]['sections_component_library'] = 'unknown';
    $payload['pages'][0]['sections_list_scroll_effect'] = 'jump';
    $payload['pages'][0]['sections_timeline_line_color'] = 'url(javascript:alert(1))';
    $payload['pages'][0]['sections_timeline_dot_style'] = 'star';
    $payload['pages'][0]['sections_timeline_appearance'] = 'diagonal';
    $payload['pages'][1]['additional_section_groups'] = [[
        'heading' => 'Learning pathways',
        'layout' => 'custom',
        'animation' => 'bounce',
        'hover_effect' => 'tilt',
        'transition' => 'instant',
        'component_library' => 'unknown',
        'list_scroll_effect' => 'jump',
        'timeline_line_color' => 'red',
        'timeline_dot_style' => 'star',
        'timeline_appearance' => 'diagonal',
        'sections' => [],
    ]];

    $response = $this->actingAs($this->admin)->put(route('admin.website.update'), $payload);

    $response->assertInvalid([
        'pages.0.sections_layout' => 'is invalid',
        'pages.0.sections_animation' => 'is invalid',
        'pages.0.sections_hover_effect' => 'is invalid',
        'pages.0.sections_transition' => 'is invalid',
        'pages.0.sections_component_library' => 'is invalid',
        'pages.0.sections_list_scroll_effect' => 'is invalid',
        'pages.0.sections_timeline_line_color' => 'is invalid',
        'pages.0.sections_timeline_dot_style' => 'is invalid',
        'pages.0.sections_timeline_appearance' => 'is invalid',
        'pages.1.additional_section_groups.0.layout' => 'is invalid',
        'pages.1.additional_section_groups.0.animation' => 'is invalid',
        'pages.1.additional_section_groups.0.hover_effect' => 'is invalid',
        'pages.1.additional_section_groups.0.transition' => 'is invalid',
        'pages.1.additional_section_groups.0.component_library' => 'is invalid',
        'pages.1.additional_section_groups.0.list_scroll_effect' => 'is invalid',
        'pages.1.additional_section_groups.0.timeline_line_color' => 'is invalid',
        'pages.1.additional_section_groups.0.timeline_dot_style' => 'is invalid',
        'pages.1.additional_section_groups.0.timeline_appearance' => 'is invalid',
    ]);
    expect(SystemSetting::get(SystemSetting::WEBSITE_PAGES_KEY))->toBe([]);
});

test('additional website section groups reject unsafe images and unexpected fields', function (): void {
    $payload = websiteUpdatePayload();
    $payload['pages'][1]['additional_section_groups'] = [[
        'heading' => 'Learning pathways',
        'sections' => [[
            'title' => 'Early learning',
            'body' => 'A thoughtful start for every student.',
            'image_url' => 'javascript:alert(1)',
        ]],
    ]];

    $this->actingAs($this->admin)
        ->put(route('admin.website.update'), $payload)
        ->assertSessionHasErrors('pages.1.additional_section_groups.0.sections.0.image_url');

    $payload = websiteUpdatePayload();
    $payload['pages'][1]['additional_section_groups'] = [[
        'heading' => 'Learning pathways',
        'sections' => [],
        'is_hidden' => true,
    ]];

    $this->actingAs($this->admin)
        ->put(route('admin.website.update'), $payload)
        ->assertSessionHasErrors('pages.1.additional_section_groups.0');

    expect(SystemSetting::get(SystemSetting::WEBSITE_PAGES_KEY))->toBe([]);
});

test('additional website section groups enforce group and card limits', function (): void {
    $payload = websiteUpdatePayload();
    $payload['pages'][1]['additional_section_groups'] = array_fill(0, 9, [
        'heading' => 'Learning pathways',
        'sections' => [],
    ]);

    $this->actingAs($this->admin)
        ->put(route('admin.website.update'), $payload)
        ->assertSessionHasErrors('pages.1.additional_section_groups');

    $payload = websiteUpdatePayload();
    $payload['pages'][1]['additional_section_groups'] = [[
        'heading' => 'Learning pathways',
        'sections' => array_map(
            static fn (int $index): array => [
                'title' => "Section {$index}",
                'body' => 'Details for this section.',
            ],
            range(0, 12)
        ),
    ]];

    $this->actingAs($this->admin)
        ->put(route('admin.website.update'), $payload)
        ->assertSessionHasErrors('pages.1.additional_section_groups.0.sections');

    expect(SystemSetting::get(SystemSetting::WEBSITE_PAGES_KEY))->toBe([]);
});

test('website pages must include a sections list even when it is empty', function (): void {
    $payload = websiteUpdatePayload();
    unset($payload['pages'][0]['sections']);

    $this->actingAs($this->admin)
        ->put(route('admin.website.update'), $payload)
        ->assertSessionHasErrors('pages.0.sections');

    expect(SystemSetting::get(SystemSetting::WEBSITE_PAGES_KEY))->toBe([]);
});

test('website content headings reject values longer than 120 characters', function (): void {
    $payload = websiteUpdatePayload();
    $payload['pages'][0]['body_heading'] = str_repeat('a', 121);
    $payload['pages'][0]['sections_heading'] = str_repeat('b', 121);

    $this->actingAs($this->admin)
        ->put(route('admin.website.update'), $payload)
        ->assertSessionHasErrors(['pages.0.body_heading', 'pages.0.sections_heading']);

    expect(SystemSetting::get(SystemSetting::WEBSITE_PAGES_KEY))->toBe([]);
});

test('website image urls reject unsafe values on pages and sections', function (string $url): void {
    $payload = websiteUpdatePayload();
    $payload['pages'][0]['image_url'] = $url;
    $payload['pages'][0]['sections'][0]['image_url'] = $url;

    $this->actingAs($this->admin)
        ->put(route('admin.website.update'), $payload)
        ->assertSessionHasErrors(['pages.0.image_url', 'pages.0.sections.0.image_url']);

    expect(SystemSetting::get('website_pages'))->toBe([]);
})->with([
    'javascript' => 'javascript:alert(1)',
    'data' => 'data:image/svg+xml,<svg></svg>',
    'protocol relative' => '//example.com/image.jpg',
    'backslash' => '/\\example.com/image.jpg',
    'whitespace' => '/images/my photo.jpg',
    'invalid http url' => 'https://',
    'too long' => '/'.str_repeat('a', 2048),
]);

test('website image alt text is limited on pages and sections', function (): void {
    $payload = websiteUpdatePayload();
    $payload['pages'][0]['image_alt'] = str_repeat('a', 256);
    $payload['pages'][0]['sections'][0]['image_alt'] = str_repeat('a', 256);

    $this->actingAs($this->admin)
        ->put(route('admin.website.update'), $payload)
        ->assertSessionHasErrors(['pages.0.image_alt', 'pages.0.sections.0.image_alt']);
});

test('admin can save navigation pages and render their custom content', function (): void {
    $payload = websiteUpdatePayload();
    $payload['pages'][2]['show_in_navigation'] = false;

    $response = $this->actingAs($this->admin)->put(route('admin.website.update'), $payload);

    $response->assertRedirect(route('admin.website.index'));
    $response->assertSessionHas('success');
    expect(SystemSetting::get('site_name'))->toBe('Northstar Academy')
        ->and(SystemSetting::get('website_pages'))->toBe($payload['pages']);

    $this->withoutVite();
    config(['inertia.ssr.enabled' => false]);
    $this->get('/pages/campus-life')
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->component('LandingPage/Page', false)
            ->where('website.page.title', 'A day in the life of our campus.')
            ->where('website.navigation.2.label', 'Contact')
            ->where('website.navigation.3.label', 'Campus life')
        );

    $this->get('/about')
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->where('website.page.title', 'Built around people.')
        );
});

test('duplicate website page slugs are rejected without saving changes', function (): void {
    $payload = websiteUpdatePayload();
    $payload['pages'][1]['slug'] = 'home';

    $this->actingAs($this->admin)
        ->put(route('admin.website.update'), $payload)
        ->assertSessionHasErrors('pages.1.slug');

    expect(SystemSetting::get('website_pages'))->toBe([]);
});

test('invalid and unexpected website page fields are rejected', function (): void {
    $payload = websiteUpdatePayload();
    $payload['pages'][1]['slug'] = 'a page';

    $this->actingAs($this->admin)
        ->put(route('admin.website.update'), $payload)
        ->assertSessionHasErrors('pages.1.slug');

    $payload = websiteUpdatePayload();
    $payload['pages'][1]['is_admin'] = true;

    $this->actingAs($this->admin)
        ->put(route('admin.website.update'), $payload)
        ->assertSessionHasErrors('pages.1');

    expect(SystemSetting::get('website_pages'))->toBe([]);
});

test('website editor requires a home page and rejects external call-to-action urls', function (): void {
    $payload = websiteUpdatePayload();
    $payload['pages'] = array_values(array_filter(
        $payload['pages'],
        static fn (array $page): bool => $page['slug'] !== 'home'
    ));

    $this->actingAs($this->admin)
        ->put(route('admin.website.update'), $payload)
        ->assertSessionHasErrors('pages');

    expect(SystemSetting::get('website_pages'))->toBe([]);

    $payload = websiteUpdatePayload();
    $payload['pages'][1]['cta_url'] = 'https://example.invalid';

    $this->actingAs($this->admin)
        ->put(route('admin.website.update'), $payload)
        ->assertSessionHasErrors('pages.1.cta_url');

    expect(SystemSetting::get('website_pages'))->toBe([]);
});

test('invalid website contact email is rejected without saving changes', function (): void {
    $payload = websiteUpdatePayload();
    $payload['contact_email'] = 'not-an-email';

    $this->actingAs($this->admin)
        ->put(route('admin.website.update'), $payload)
        ->assertSessionHasErrors('contact_email');

    expect(SystemSetting::get('site_name'))->toBe('CampusFlow')
        ->and(SystemSetting::get('website_pages'))->toBe([]);
});

test('non-admin users cannot update website content', function (): void {
    $teacher = User::factory()->create(['email_verified_at' => now()]);
    $teacher->assignRole(RoleName::Teacher->value);

    $this->actingAs($teacher)
        ->put(route('admin.website.update'), websiteUpdatePayload())
        ->assertForbidden();

    expect(SystemSetting::get('site_name'))->toBe('CampusFlow')
        ->and(SystemSetting::get('website_pages'))->toBe([]);
});

test('admin can remove website pages and their public routes return not found', function (): void {
    $payload = websiteUpdatePayload();
    $payload['pages'] = array_values(array_filter(
        $payload['pages'],
        static fn (array $page): bool => ! in_array($page['slug'], ['about', 'campus-life'], true)
    ));

    $this->actingAs($this->admin)->put(route('admin.website.update'), $payload)->assertRedirect();

    $this->withoutVite();
    config(['inertia.ssr.enabled' => false]);
    $this->get('/about')->assertNotFound();
    $this->get('/pages/campus-life')->assertNotFound();
});

test('website pages use existing landing settings as initial content defaults', function (): void {
    SystemSetting::set('site_name', 'Legacy Academy', 'landing', 'string');
    SystemSetting::set('hero_title', 'The existing welcome message', 'landing', 'string');
    $this->withoutVite();

    $this->actingAs($this->admin)
        ->get(route('admin.website.index'))
        ->assertInertia(fn (Assert $page): Assert => $page
            ->where('website.site_name', 'Legacy Academy')
            ->where('website.pages.0.title', 'The existing welcome message')
        );
});

test('non-admin users cannot update public landing page content', function (): void {
    $teacher = User::factory()->create(['email_verified_at' => now()]);
    $teacher->assignRole(RoleName::Teacher->value);

    $this->actingAs($teacher)
        ->post(route('admin.settings.update'), ['site_name' => 'Untrusted content'])
        ->assertForbidden();

    expect(SystemSetting::get('site_name'))->toBe('CampusFlow');
});

test('admin can whitelist an IPv4 address and CIDR subnet', function (): void {
    // Single IPv4
    $response1 = $this->actingAs($this->admin)->post(route('admin.settings.ips.store'), [
        'ip_address' => '10.0.0.15',
        'label' => 'Office Workstation',
        'description' => 'Main developer desk',
        'is_active' => true,
    ]);

    $response1->assertRedirect();
    $response1->assertSessionHas('success');

    $this->assertDatabaseHas('whitelisted_ips', [
        'ip_address' => '10.0.0.15',
        'label' => 'Office Workstation',
        'is_active' => true,
    ]);

    // CIDR Subnet
    $response2 = $this->actingAs($this->admin)->post(route('admin.settings.ips.store'), [
        'ip_address' => '192.168.100.0/24',
        'label' => 'Branch Subnet',
        'is_active' => true,
    ]);

    $response2->assertRedirect();
    $this->assertDatabaseHas('whitelisted_ips', [
        'ip_address' => '192.168.100.0/24',
        'label' => 'Branch Subnet',
    ]);
});

test('it validates and rejects invalid IP address formats', function (): void {
    $response = $this->actingAs($this->admin)->post(route('admin.settings.ips.store'), [
        'ip_address' => '999.999.999.999',
        'label' => 'Invalid IP',
    ]);

    $response->assertSessionHasErrors(['ip_address']);
});

test('admin can update a whitelisted IP entry', function (): void {
    $ip = WhitelistedIp::query()->create([
        'ip_address' => '172.16.0.1',
        'label' => 'Old Label',
        'is_active' => true,
    ]);

    $response = $this->actingAs($this->admin)->put(route('admin.settings.ips.update', $ip), [
        'ip_address' => '172.16.0.2',
        'label' => 'Updated Label',
        'description' => 'Updated description',
        'is_active' => false,
    ]);

    $response->assertRedirect();
    $response->assertSessionHas('success');

    $ip->refresh();
    expect($ip->ip_address)->toBe('172.16.0.2')
        ->and($ip->label)->toBe('Updated Label')
        ->and($ip->is_active)->toBeFalse();
});

test('admin can toggle active status of whitelisted IP', function (): void {
    $ip = WhitelistedIp::query()->create([
        'ip_address' => '192.168.1.99',
        'label' => 'Test IP',
        'is_active' => true,
    ]);

    $response = $this->actingAs($this->admin)->patch(route('admin.settings.ips.toggle', $ip));

    $response->assertRedirect();

    $ip->refresh();
    expect($ip->is_active)->toBeFalse();

    $this->actingAs($this->admin)->patch(route('admin.settings.ips.toggle', $ip));
    $ip->refresh();
    expect($ip->is_active)->toBeTrue();
});

test('admin can delete a whitelisted IP address', function (): void {
    $ip = WhitelistedIp::query()->create([
        'ip_address' => '192.168.1.88',
        'label' => 'Temporary IP',
        'is_active' => true,
    ]);

    $response = $this->actingAs($this->admin)->delete(route('admin.settings.ips.destroy', $ip));

    $response->assertRedirect();
    $this->assertDatabaseMissing('whitelisted_ips', ['id' => $ip->id]);
});

test('admin can toggle global IP whitelist enforcement', function (): void {
    expect(SystemSetting::get('ip_whitelist_enabled'))->toBeFalse();

    $response = $this->actingAs($this->admin)->post(route('admin.settings.ips.toggle-whitelist'), [
        'enabled' => true,
    ]);

    $response->assertRedirect();

    expect(SystemSetting::get('ip_whitelist_enabled'))->toBeTrue();
});

test('IP whitelist middleware allows authorized IPs and denies unauthorized IPs when active', function (): void {
    Route::middleware(['web', 'ip.whitelist'])->get('/_test-ip-protected', fn (): ResponseFactory|Response => response('Protected Area'));

    // 1. When whitelist is disabled, any IP is permitted
    SystemSetting::set('ip_whitelist_enabled', false);
    $response1 = $this->withServerVariables(['REMOTE_ADDR' => '203.0.113.5'])->get('/_test-ip-protected');
    $response1->assertOk();

    // 2. Enable whitelist enforcement
    SystemSetting::set('ip_whitelist_enabled', true);

    // Whitelist a specific IP and subnet
    WhitelistedIp::query()->create([
        'ip_address' => '203.0.113.50',
        'label' => 'Authorized IP',
        'is_active' => true,
    ]);

    WhitelistedIp::query()->create([
        'ip_address' => '198.51.100.0/24',
        'label' => 'Authorized Subnet',
        'is_active' => true,
    ]);

    // Authorized exact IP succeeds
    $response2 = $this->withServerVariables(['REMOTE_ADDR' => '203.0.113.50'])->get('/_test-ip-protected');
    $response2->assertOk();

    // Authorized subnet IP succeeds
    $response3 = $this->withServerVariables(['REMOTE_ADDR' => '198.51.100.42'])->get('/_test-ip-protected');
    $response3->assertOk();

    // Unauthorized external IP gets 403 Forbidden
    $response4 = $this->withServerVariables(['REMOTE_ADDR' => '203.0.113.99'])->get('/_test-ip-protected');
    $response4->assertForbidden();
});
