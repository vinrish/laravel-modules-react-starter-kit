<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;
use Modules\Admin\Models\SystemSetting;
use Modules\Admin\Services\ModuleManager;
use Modules\Auth\Models\User;
use Modules\Role\Enums\RoleName;

final class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    public function __construct(private readonly ModuleManager $moduleManager) {}

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        /** @var User|null $user */
        $user = $request->user();

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $user !== null ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'avatar' => $user->avatar,
                    'avatar_url' => $user->avatar_url,
                    'email_verified_at' => $user->email_verified_at?->toISOString(),
                    'roles' => $user->getRoleNames()->toArray(),
                    'permissions' => $user->getAllPermissions()->pluck('name')->toArray(),
                ] : null,
            ],
            'flash' => [
                'success' => fn (): mixed => $request->session()->get('success'),
                'error' => fn (): mixed => $request->session()->get('error'),
                'status' => fn (): mixed => $request->session()->get('status'),
            ],
            'module_navigation' => fn (): array => $user?->hasRole(RoleName::Admin->value)
                ? $this->moduleManager->adminNavigation()
                : [],
            'module_sidebar_order' => fn (): array => $user?->hasRole(RoleName::Admin->value)
                ? array_column($this->moduleManager->adminNavigationModules(), 'name')
                : [],
            'sidebar_navigation' => fn (): array => $user?->hasRole(RoleName::Admin->value)
                ? $this->moduleManager->adminSidebarNavigation()
                : [],
            'settings' => rescue(fn (): array => [
                'auth_layout' => (string) SystemSetting::get('auth_layout', 'centered'),
                'theme' => (string) SystemSetting::get('theme', 'system'),
                'theme_color' => (string) SystemSetting::get('theme_color', 'neutral'),
                'theme_design' => (string) SystemSetting::get('theme_design', 'classic'),
                'theme_skin' => (string) SystemSetting::get('theme_skin', 'default'),
                'theme_customization' => SystemSetting::get('theme_customization', []),
                'language' => (string) SystemSetting::get('language', 'en'),
                'sidebar_theme' => (string) SystemSetting::get('sidebar_theme', 'default'),
                'sidebar_layout' => (string) SystemSetting::get('sidebar_layout', 'attached'),
                'sidebar_position' => (string) SystemSetting::get('sidebar_position', 'left'),
                'sidebar_font_size' => (string) SystemSetting::get('sidebar_font_size', 'compact'),
                'sidebar_content_divider' => (bool) SystemSetting::get('sidebar_content_divider', true),
                'navbar_theme' => (string) SystemSetting::get('navbar_theme', 'default'),
                'navbar_layout' => (string) SystemSetting::get('navbar_layout', 'attached'),
                'navbar_position' => (string) SystemSetting::get('navbar_position', 'top'),
                'navbar_behavior' => (string) SystemSetting::get('navbar_behavior', 'automatic'),
                'navbar_density' => (string) SystemSetting::get('navbar_density', 'comfortable'),
                'navbar_item_order' => SystemSetting::get('navbar_item_order', []),
            ], fn (): array => [
                'auth_layout' => 'centered',
                'theme' => 'system',
                'theme_color' => 'neutral',
                'theme_design' => 'classic',
                'theme_skin' => 'default',
                'theme_customization' => [],
                'language' => 'en',
                'sidebar_theme' => 'default',
                'sidebar_layout' => 'attached',
                'sidebar_position' => 'left',
                'sidebar_font_size' => 'compact',
                'sidebar_content_divider' => true,
                'navbar_theme' => 'default',
                'navbar_layout' => 'attached',
                'navbar_position' => 'top',
                'navbar_behavior' => 'automatic',
                'navbar_density' => 'comfortable',
                'navbar_item_order' => [],
            ]),
        ];
    }
}
