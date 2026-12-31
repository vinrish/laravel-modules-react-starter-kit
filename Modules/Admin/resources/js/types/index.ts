import type {
    ThemeCustomization,
    ThemeDesign,
    ThemeSkin,
} from '@/lib/appearance';

export interface WhitelistedIp {
    id: string;
    ip_address: string;
    label: string;
    description: string | null;
    is_active: boolean;
    last_accessed_at: string | null;
    created_by: string | null;
    created_at: string;
    updated_at: string;
    creator?: {
        id: string;
        name: string;
        email: string;
    } | null;
}

export interface SystemSettings {
    auth_layout:
        | 'centered'
        | 'split'
        | 'minimal'
        | 'split-editorial'
        | 'split-midnight';
    google_login_enabled: boolean;
    theme: 'light' | 'dark' | 'system';
    theme_color: string;
    theme_design: ThemeDesign;
    theme_skin: ThemeSkin;
    theme_customization: ThemeCustomization;
    language: string;
    fallback_language: string;
    timezone: string;
    date_format: string;
    time_format: '12h' | '24h';
    ip_whitelist_enabled: boolean;
    ip_whitelist_mode: 'block' | 'monitor_only';
    module_sidebar_order: string[];
    sidebar_theme:
        | 'default'
        | 'midnight'
        | 'slate'
        | 'ocean'
        | 'island'
        | 'aura';
    sidebar_layout: 'attached' | 'floating' | 'inset';
    sidebar_position: 'left' | 'right';
    sidebar_font_size: 'compact' | 'comfortable';
    sidebar_content_divider: boolean;
    sidebar_section_order: string[];
    sidebar_item_order: string[];
    navbar_theme:
        | 'default'
        | 'midnight'
        | 'slate'
        | 'ocean'
        | 'island'
        | 'aura';
    navbar_layout: 'attached' | 'floating' | 'inset';
    navbar_position: 'top' | 'bottom';
    navbar_behavior: 'automatic' | 'static' | 'sticky' | 'fixed';
    navbar_density: 'compact' | 'comfortable';
    navbar_item_order: string[];
    [key: string]: any;
}

export interface SettingStats {
    total_ips: number;
    active_ips: number;
    inactive_ips: number;
    whitelist_enabled: boolean;
    whitelist_mode: string;
    current_theme: string;
    current_language: string;
}

export interface LanguageOption {
    code: string;
    name: string;
    native: string;
    dir: 'ltr' | 'rtl';
}

export interface SettingsFilters {
    search?: string | null;
    status?: string | null;
}
