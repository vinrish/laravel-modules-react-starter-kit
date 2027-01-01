import type { Auth } from './auth';
import type { ComponentType, ReactNode } from 'react';
import type {
    ThemeCustomization,
    ThemeDesign,
    ThemeSkin,
} from '@/lib/appearance';

export type * from './auth';

export interface BreadcrumbItem {
    title?: string;
    label?: string; // For backward compatibility
    href?: string;
}

export interface NavItem {
    id?: string;
    title: string;
    name?: string; // For backward compatibility
    href: string;
    icon?: ComponentType<{ className?: string }> | ReactNode;
    isActive?: boolean;
    active?: boolean; // For backward compatibility
    badge?: string | number;
}

export interface NavGroup {
    title?: string;
    heading?: string;
    items: NavItem[];
}

export interface ModuleNavigationItem {
    title: string;
    href: string;
    icon: string;
    permission?: string;
}

export interface ModuleNavigationGroup {
    heading: string;
    items: ModuleNavigationItem[];
}

export interface SidebarModuleNavigationGroup extends ModuleNavigationGroup {
    module: string;
}

export interface SidebarNavigationItem extends ModuleNavigationItem {
    id: string;
    permission?: string;
}

export interface SidebarNavigationGroup {
    id: string;
    module: string;
    heading: string | null;
    enabled: boolean;
    items: SidebarNavigationItem[];
}

export interface ManagedModule {
    name: string;
    description: string;
    enabled: boolean;
    protected: boolean;
    navigation: ModuleNavigationGroup | null;
}

export interface FlashMessages {
    success?: string | null;
    error?: string | null;
    status?: string | null;
}

export interface SystemSettingsShared {
    auth_layout?:
        | 'centered'
        | 'split'
        | 'minimal'
        | 'split-editorial'
        | 'split-midnight';
    theme?: 'light' | 'dark' | 'system';
    theme_color?: string;
    theme_design?: ThemeDesign;
    theme_skin?: ThemeSkin;
    theme_customization?: ThemeCustomization;
    language?: string;
    sidebar_theme?:
        | 'default'
        | 'midnight'
        | 'slate'
        | 'ocean'
        | 'island'
        | 'aura';
    sidebar_layout?: 'attached' | 'floating' | 'inset';
    sidebar_position?: 'left' | 'right';
    sidebar_font_size?: 'compact' | 'comfortable';
    sidebar_content_divider?: boolean;
    navbar_theme?:
        | 'default'
        | 'midnight'
        | 'slate'
        | 'ocean'
        | 'island'
        | 'aura';
    navbar_layout?: 'attached' | 'floating' | 'inset';
    navbar_position?: 'top' | 'bottom';
    navbar_behavior?: 'automatic' | 'static' | 'sticky' | 'fixed';
    navbar_density?: 'compact' | 'comfortable';
    navbar_item_order?: string[];
    [key: string]: unknown;
}

export interface SharedData {
    name?: string;
    auth: Auth;
    flash?: FlashMessages;
    settings?: SystemSettingsShared;
    module_navigation?: SidebarModuleNavigationGroup[];
    module_sidebar_order?: string[];
    sidebar_navigation?: SidebarNavigationGroup[];
    [key: string]: unknown;
}

export interface AppLayoutProps {
    title?: string;
    subtitle?: string;
    action?: ReactNode;
    breadcrumbs?: BreadcrumbItem[];
}
