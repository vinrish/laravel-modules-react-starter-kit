<?php

declare(strict_types=1);

namespace Modules\Admin\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\WithoutIncrementing;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;
use Spatie\Activitylog\Models\Concerns\LogsActivity;
use Spatie\Activitylog\Support\LogOptions;

/**
 * @property string $key
 * @property string|null $value
 * @property string $group
 * @property string $type
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['key', 'value', 'group', 'type'])]
#[WithoutIncrementing]
final class SystemSetting extends Model
{
    /** @use HasFactory<Factory<static>> */
    use HasFactory;

    use LogsActivity;

    /**
     * Default system setting configurations.
     *
     * @var array<string, array{value: mixed, group: string, type: string}>
     */
    public const array DEFAULTS = [
        'auth_layout' => ['value' => 'centered', 'group' => 'authentication', 'type' => 'string'],
        'google_login_enabled' => ['value' => false, 'group' => 'authentication', 'type' => 'boolean'],
        'theme' => ['value' => 'system', 'group' => 'appearance', 'type' => 'string'],
        'theme_color' => ['value' => 'neutral', 'group' => 'appearance', 'type' => 'string'],
        'theme_design' => ['value' => 'classic', 'group' => 'appearance', 'type' => 'string'],
        'theme_skin' => ['value' => 'default', 'group' => 'appearance', 'type' => 'string'],
        'theme_customization' => ['value' => [], 'group' => 'appearance', 'type' => 'json'],
        'language' => ['value' => 'en', 'group' => 'localization', 'type' => 'string'],
        'fallback_language' => ['value' => 'en', 'group' => 'localization', 'type' => 'string'],
        'timezone' => ['value' => 'UTC', 'group' => 'localization', 'type' => 'string'],
        'date_format' => ['value' => 'YYYY-MM-DD', 'group' => 'localization', 'type' => 'string'],
        'time_format' => ['value' => '24h', 'group' => 'localization', 'type' => 'string'],
        'ip_whitelist_enabled' => ['value' => false, 'group' => 'security', 'type' => 'boolean'],
        'ip_whitelist_mode' => ['value' => 'block', 'group' => 'security', 'type' => 'string'],
        'module_sidebar_order' => ['value' => [], 'group' => 'navigation', 'type' => 'json'],
        'sidebar_theme' => ['value' => 'default', 'group' => 'navigation', 'type' => 'string'],
        'sidebar_layout' => ['value' => 'attached', 'group' => 'navigation', 'type' => 'string'],
        'sidebar_position' => ['value' => 'left', 'group' => 'navigation', 'type' => 'string'],
        'sidebar_font_size' => ['value' => 'compact', 'group' => 'navigation', 'type' => 'string'],
        'sidebar_content_divider' => ['value' => true, 'group' => 'navigation', 'type' => 'boolean'],
        'sidebar_section_order' => ['value' => [], 'group' => 'navigation', 'type' => 'json'],
        'sidebar_item_order' => ['value' => [], 'group' => 'navigation', 'type' => 'json'],
        'navbar_theme' => ['value' => 'default', 'group' => 'navigation', 'type' => 'string'],
        'navbar_layout' => ['value' => 'attached', 'group' => 'navigation', 'type' => 'string'],
        'navbar_position' => ['value' => 'top', 'group' => 'navigation', 'type' => 'string'],
        'navbar_behavior' => ['value' => 'automatic', 'group' => 'navigation', 'type' => 'string'],
        'navbar_density' => ['value' => 'comfortable', 'group' => 'navigation', 'type' => 'string'],
        'navbar_item_order' => ['value' => [], 'group' => 'navigation', 'type' => 'json'],
        'site_name' => ['value' => 'CampusFlow', 'group' => 'landing', 'type' => 'string'],
        'site_tagline' => ['value' => 'One connected campus. A thousand little wins.', 'group' => 'landing', 'type' => 'string'],
        'hero_eyebrow' => ['value' => 'A better kind of school day', 'group' => 'landing', 'type' => 'string'],
        'hero_title' => ['value' => 'Make room for what matters.', 'group' => 'landing', 'type' => 'string'],
        'hero_description' => ['value' => 'CampusFlow brings admissions, academics, family communication, and campus operations into one thoughtful workspace—so your people can focus on the moments that move students forward.', 'group' => 'landing', 'type' => 'string'],
        'hero_primary_label' => ['value' => 'Explore the platform', 'group' => 'landing', 'type' => 'string'],
        'hero_secondary_label' => ['value' => 'Meet CampusFlow', 'group' => 'landing', 'type' => 'string'],
        'features_title' => ['value' => 'The whole school, moving together.', 'group' => 'landing', 'type' => 'string'],
        'features_description' => ['value' => 'Less juggling between tools. More clarity for every person who makes a school run.', 'group' => 'landing', 'type' => 'string'],
        'about_title' => ['value' => 'Good school days don’t happen by accident.', 'group' => 'landing', 'type' => 'string'],
        'about_description' => ['value' => 'They come from educators who know their students, families who feel connected, and teams that have the right information at the right moment. CampusFlow helps make space for all of it.', 'group' => 'landing', 'type' => 'string'],
        'contact_title' => ['value' => 'Let’s make your next school day better.', 'group' => 'landing', 'type' => 'string'],
        'contact_description' => ['value' => 'Tell us what your school is working toward. We’ll show you what a calmer, more connected campus can look like.', 'group' => 'landing', 'type' => 'string'],
        'contact_email' => ['value' => 'hello@campusflow.school', 'group' => 'landing', 'type' => 'string'],
        'contact_phone' => ['value' => '+1 (555) 014-2026', 'group' => 'landing', 'type' => 'string'],
        'website_pages' => ['value' => [], 'group' => 'website', 'type' => 'json'],
    ];

    public const string WEBSITE_PAGES_KEY = 'website_pages';

    /**
     * Settings that are safe to expose on public landing pages.
     *
     * @var array<int, string>
     */
    public const array LANDING_PAGE_KEYS = [
        'site_name',
        'site_tagline',
        'hero_eyebrow',
        'hero_title',
        'hero_description',
        'hero_primary_label',
        'hero_secondary_label',
        'features_title',
        'features_description',
        'about_title',
        'about_description',
        'contact_title',
        'contact_description',
        'contact_email',
        'contact_phone',
    ];

    /**
     * The primary key associated with the table.
     */
    protected $primaryKey = 'key';

    /**
     * The "type" of the primary key ID.
     */
    protected $keyType = 'string';

    /**
     * Retrieve a system setting value by key with fallback.
     */
    public static function get(string $key, mixed $default = null): mixed
    {
        $setting = self::query()->find($key);

        if ($setting === null) {
            return $default ?? (self::DEFAULTS[$key]['value'] ?? null);
        }

        return self::castValue($setting->value, $setting->type);
    }

    /**
     * Store or update a system setting value.
     */
    public static function set(string $key, mixed $value, ?string $group = null, ?string $type = null): void
    {
        $group ??= self::DEFAULTS[$key]['group'] ?? 'general';
        $type ??= self::DEFAULTS[$key]['type'] ?? self::inferType($value);

        $storedValue = match ($type) {
            'boolean' => $value ? '1' : '0',
            'json', 'array' => json_encode($value),
            default => (string) $value,
        };

        self::query()->updateOrCreate(
            ['key' => $key],
            [
                'value' => $storedValue,
                'group' => $group,
                'type' => $type,
            ]
        );
    }

    /**
     * Get all settings merged with system defaults.
     *
     * @return array<string, mixed>
     */
    public static function getAll(): array
    {
        $stored = self::query()->get()->keyBy('key');
        $result = [];

        foreach (self::DEFAULTS as $key => $meta) {
            if ($stored->has($key)) {
                $item = $stored->get($key);
                $result[$key] = self::castValue($item->value, $item->type);
            } else {
                $result[$key] = $meta['value'];
            }
        }

        // Include any additional dynamic settings not in defaults
        foreach ($stored as $key => $item) {
            $result[$key] ??= self::castValue($item->value, $item->type);
        }

        return $result;
    }

    /**
     * Get only the public landing page settings with default fallbacks.
     *
     * @return array<string, mixed>
     */
    public static function getLandingPageSettings(): array
    {
        $stored = self::query()
            ->whereKey(self::LANDING_PAGE_KEYS)
            ->get()
            ->keyBy('key');
        $result = [];

        foreach (self::LANDING_PAGE_KEYS as $key) {
            $setting = $stored->get($key);
            $result[$key] = $setting === null
                ? self::DEFAULTS[$key]['value']
                : self::castValue($setting->value, $setting->type);
        }

        return $result;
    }

    /**
     * Get public website branding and editable page content, with legacy content as defaults.
     *
     * @return array{site_name: string, site_tagline: string, contact_email: string, contact_phone: string, pages: array<int, array<string, mixed>>}
     */
    public static function getWebsiteSettings(): array
    {
        $landingSettings = self::getLandingPageSettings();
        $pages = self::get(self::WEBSITE_PAGES_KEY, []);

        if (! is_array($pages) || $pages === []) {
            $pages = self::defaultWebsitePages($landingSettings);
        }

        return [
            'site_name' => (string) $landingSettings['site_name'],
            'site_tagline' => (string) $landingSettings['site_tagline'],
            'contact_email' => (string) $landingSettings['contact_email'],
            'contact_phone' => (string) $landingSettings['contact_phone'],
            'pages' => array_values($pages),
        ];
    }

    public function getActivitylogOptions(): LogOptions
    {
        $attributes = ['key', 'group', 'type'];

        if (array_key_exists($this->key, self::DEFAULTS)) {
            $attributes[] = 'value';
        }

        return LogOptions::defaults()
            ->logOnly($attributes)
            ->logOnlyDirty()
            ->dontLogEmptyChanges();
    }

    /**
     * @param  array<string, mixed>  $settings
     * @return array<int, array<string, mixed>>
     */
    private static function defaultWebsitePages(array $settings): array
    {
        return [
            [
                'slug' => 'home',
                'label' => 'Home',
                'eyebrow' => $settings['hero_eyebrow'],
                'title' => $settings['hero_title'],
                'description' => $settings['hero_description'],
                'body' => '',
                'sections' => [
                    ['title' => 'Keep every learner in view', 'body' => 'Bring attendance, learning milestones, and student support into a picture your whole team can understand.'],
                    ['title' => 'Bring people closer', 'body' => 'Share the right updates with families and staff, without another inbox to keep track of.'],
                    ['title' => 'Make the day flow', 'body' => 'Coordinate campus routines, calendars, and daily work in one place that feels easy to use.'],
                ],
                'cta_label' => $settings['hero_primary_label'],
                'cta_url' => '/features',
                'show_in_navigation' => true,
            ],
            [
                'slug' => 'features',
                'label' => 'Platform',
                'eyebrow' => 'The CampusFlow platform',
                'title' => $settings['features_title'],
                'description' => $settings['features_description'],
                'body' => '',
                'sections' => [
                    ['title' => 'A fuller picture of every learner', 'body' => 'Bring attendance, academic progress, and student support together so no important detail gets lost between systems.'],
                    ['title' => 'Family communication that connects', 'body' => 'Give families a clear, welcoming place to stay close to classroom moments, school news, and the details of the day.'],
                    ['title' => 'A calendar everyone can count on', 'body' => 'Keep events, schedules, and campus routines easy to find, share, and coordinate across your community.'],
                    ['title' => 'Less busywork, more good work', 'body' => 'Make everyday workflows feel simpler for the people who welcome, guide, and support students.'],
                    ['title' => 'Clear signals for your whole team', 'body' => 'Turn school-wide information into useful insights that help staff spot patterns and plan their next step.'],
                    ['title' => 'Updates that reach the right people', 'body' => 'Keep announcements and reminders relevant, timely, and easy for families and staff to follow up on.'],
                ],
                'cta_label' => 'See it in action',
                'cta_url' => '/contact',
                'show_in_navigation' => true,
            ],
            [
                'slug' => 'about',
                'label' => 'Our story',
                'eyebrow' => 'A little more human',
                'title' => $settings['about_title'],
                'description' => $settings['about_description'],
                'body' => 'CampusFlow is a shared space for the people who teach, learn, care, and keep a school moving. It brings everyday school life into focus without losing sight of what makes it meaningful: people showing up for one another.',
                'sections' => [
                    ['title' => 'People before process', 'body' => 'Technology should make the human part of school easier to protect.'],
                    ['title' => 'Clarity creates possibility', 'body' => 'When everyone has the right context, small decisions get better.'],
                    ['title' => 'Progress, made together', 'body' => 'The best school days are built by a whole community, not a single tool.'],
                ],
                'cta_label' => $settings['hero_secondary_label'],
                'cta_url' => '/features',
                'show_in_navigation' => true,
            ],
            [
                'slug' => 'contact',
                'label' => 'Contact',
                'eyebrow' => 'Let’s start a conversation',
                'title' => $settings['contact_title'],
                'description' => $settings['contact_description'],
                'body' => 'Reach out in the way that works for you. We’d love to hear what your school is building toward.',
                'sections' => [],
                'cta_label' => 'Explore the platform',
                'cta_url' => '/features',
                'show_in_navigation' => true,
            ],
        ];
    }

    /**
     * Cast string value from database to native type.
     */
    private static function castValue(?string $value, string $type): mixed
    {
        if ($value === null) {
            return null;
        }

        return match ($type) {
            'boolean', 'bool' => filter_var($value, FILTER_VALIDATE_BOOLEAN),
            'integer', 'int' => (int) $value,
            'float' => (float) $value,
            'json', 'array' => json_decode($value, true),
            default => $value,
        };
    }

    /**
     * Infer type from PHP value.
     */
    private static function inferType(mixed $value): string
    {
        if (is_bool($value)) {
            return 'boolean';
        }

        if (is_int($value)) {
            return 'integer';
        }

        if (is_array($value)) {
            return 'json';
        }

        return 'string';
    }
}
