<?php

declare(strict_types=1);

namespace Modules\Admin\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Modules\Admin\Models\SystemSetting;
use Modules\Admin\Services\ModuleManager;

final class UpdateSystemSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('update', SystemSetting::class) ?? false;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $navigationModuleNames = array_column(
            resolve(ModuleManager::class)->adminNavigationModules(),
            'name',
        );
        $sidebarNavigation = resolve(ModuleManager::class)->adminSidebarNavigation();
        $sidebarSectionIds = array_column($sidebarNavigation, 'id');
        $sidebarItemIds = array_column(array_merge(...array_column($sidebarNavigation, 'items')), 'id');

        return [
            'auth_layout' => ['nullable', 'string', Rule::in([
                'centered', 'split', 'minimal', 'split-editorial', 'split-midnight',
            ])],
            'google_login_enabled' => ['sometimes', 'boolean'],
            'theme' => ['nullable', 'string', 'in:light,dark,system'],
            'theme_color' => ['nullable', 'string', 'max:50'],
            'theme_design' => ['nullable', 'string', Rule::in([
                'classic', 'island', 'aura', 'forest', 'emerald', 'sunset', 'materialize', 'rosewood',
                'catppuccin-mocha', 'nord', 'graphite', 'teal', 'workplace', 'custom',
            ])],
            'theme_skin' => ['nullable', 'string', Rule::in(['default', 'bordered'])],
            'theme_customization' => ['sometimes', 'array:light,dark'],
            'theme_customization.light' => ['required_with:theme_customization', 'array:background,foreground,surface,surface_foreground,border,sidebar,sidebar_foreground,navbar,navbar_foreground'],
            'theme_customization.light.background' => ['required_with:theme_customization.light', 'regex:/\A#[0-9A-Fa-f]{6}\z/'],
            'theme_customization.light.foreground' => ['required_with:theme_customization.light', 'regex:/\A#[0-9A-Fa-f]{6}\z/'],
            'theme_customization.light.surface' => ['required_with:theme_customization.light', 'regex:/\A#[0-9A-Fa-f]{6}\z/'],
            'theme_customization.light.surface_foreground' => ['required_with:theme_customization.light', 'regex:/\A#[0-9A-Fa-f]{6}\z/'],
            'theme_customization.light.border' => ['required_with:theme_customization.light', 'regex:/\A#[0-9A-Fa-f]{6}\z/'],
            'theme_customization.light.sidebar' => ['required_with:theme_customization.light', 'regex:/\A#[0-9A-Fa-f]{6}\z/'],
            'theme_customization.light.sidebar_foreground' => ['required_with:theme_customization.light', 'regex:/\A#[0-9A-Fa-f]{6}\z/'],
            'theme_customization.light.navbar' => ['required_with:theme_customization.light', 'regex:/\A#[0-9A-Fa-f]{6}\z/'],
            'theme_customization.light.navbar_foreground' => ['required_with:theme_customization.light', 'regex:/\A#[0-9A-Fa-f]{6}\z/'],
            'theme_customization.dark' => ['required_with:theme_customization', 'array:background,foreground,surface,surface_foreground,border,sidebar,sidebar_foreground,navbar,navbar_foreground'],
            'theme_customization.dark.background' => ['required_with:theme_customization.dark', 'regex:/\A#[0-9A-Fa-f]{6}\z/'],
            'theme_customization.dark.foreground' => ['required_with:theme_customization.dark', 'regex:/\A#[0-9A-Fa-f]{6}\z/'],
            'theme_customization.dark.surface' => ['required_with:theme_customization.dark', 'regex:/\A#[0-9A-Fa-f]{6}\z/'],
            'theme_customization.dark.surface_foreground' => ['required_with:theme_customization.dark', 'regex:/\A#[0-9A-Fa-f]{6}\z/'],
            'theme_customization.dark.border' => ['required_with:theme_customization.dark', 'regex:/\A#[0-9A-Fa-f]{6}\z/'],
            'theme_customization.dark.sidebar' => ['required_with:theme_customization.dark', 'regex:/\A#[0-9A-Fa-f]{6}\z/'],
            'theme_customization.dark.sidebar_foreground' => ['required_with:theme_customization.dark', 'regex:/\A#[0-9A-Fa-f]{6}\z/'],
            'theme_customization.dark.navbar' => ['required_with:theme_customization.dark', 'regex:/\A#[0-9A-Fa-f]{6}\z/'],
            'theme_customization.dark.navbar_foreground' => ['required_with:theme_customization.dark', 'regex:/\A#[0-9A-Fa-f]{6}\z/'],
            'language' => ['nullable', 'string', 'max:10'],
            'fallback_language' => ['nullable', 'string', 'max:10'],
            'timezone' => ['nullable', 'string', 'max:100'],
            'date_format' => ['nullable', 'string', 'max:50'],
            'time_format' => ['nullable', 'string', 'in:12h,24h'],
            'ip_whitelist_enabled' => ['nullable', 'boolean'],
            'ip_whitelist_mode' => ['nullable', 'string', 'in:block,monitor_only'],
            'module_sidebar_order' => ['sometimes', 'array', 'list'],
            'module_sidebar_order.*' => ['string', 'distinct:strict', Rule::in($navigationModuleNames)],
            'sidebar_theme' => ['nullable', 'string', Rule::in(['default', 'midnight', 'slate', 'ocean', 'island', 'aura'])],
            'sidebar_layout' => ['nullable', 'string', Rule::in(['attached', 'floating', 'inset'])],
            'sidebar_position' => ['nullable', 'string', Rule::in(['left', 'right'])],
            'sidebar_font_size' => ['nullable', 'string', Rule::in(['compact', 'comfortable'])],
            'sidebar_content_divider' => ['nullable', 'boolean'],
            'sidebar_section_order' => ['sometimes', 'array', 'list'],
            'sidebar_section_order.*' => ['string', 'distinct:strict', Rule::in($sidebarSectionIds)],
            'sidebar_item_order' => ['sometimes', 'array', 'list'],
            'sidebar_item_order.*' => ['string', 'distinct:strict', Rule::in($sidebarItemIds)],
            'navbar_theme' => ['nullable', 'string', Rule::in(['default', 'midnight', 'slate', 'ocean', 'island', 'aura'])],
            'navbar_layout' => ['nullable', 'string', Rule::in(['attached', 'floating', 'inset'])],
            'navbar_position' => ['nullable', 'string', Rule::in(['top', 'bottom'])],
            'navbar_behavior' => ['nullable', 'string', Rule::in(['automatic', 'static', 'sticky', 'fixed'])],
            'navbar_density' => ['nullable', 'string', Rule::in(['compact', 'comfortable'])],
            'navbar_item_order' => ['sometimes', 'array', 'list'],
            'navbar_item_order.*' => ['string', 'distinct:strict', Rule::in(['home', 'admin-dashboard', 'roles', 'permissions', 'create-role'])],
        ];
    }
}
