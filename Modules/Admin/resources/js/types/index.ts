import type {
    ThemeCustomization,
    ThemeDesign,
    ThemeSkin,
} from '@/lib/appearance';

export interface Role {
    id: number | string;
    name: string;
    guard_name: string;
    created_at?: string;
    updated_at?: string;
    permissions?: Array<{
        id: number | string;
        name: string;
    }>;
}

export interface AdminUser {
    id: string | number;
    name: string;
    email: string;
    email_verified_at: string | null;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    roles?: Role[];
    permissions?: Array<{
        id: number | string;
        name: string;
    }>;
}

export interface UserStats {
    total_users: number;
    active_users: number;
    inactive_users: number;
    admins_count: number;
    teachers_count: number;
    students_count: number;
    parents_count: number;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface PaginatedData<T> {
    data: T[];
    current_page: number;
    first_page_url: string;
    from: number | null;
    last_page: number;
    last_page_url: string;
    links: PaginationLink[];
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number | null;
    total: number;
}

export interface UserFilters {
    search?: string | null;
    role?: string | null;
    status?: string | null;
}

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
