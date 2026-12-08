import type { Auth } from './auth';
import type { ComponentType, ReactNode } from 'react';

export type * from './auth';

export interface BreadcrumbItem {
    title?: string;
    label?: string; // For backward compatibility
    href?: string;
}

export interface NavItem {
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
}

export interface ModuleNavigationGroup {
    heading: string;
    items: ModuleNavigationItem[];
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
    theme?: 'light' | 'dark' | 'system';
    theme_color?: string;
    language?: string;
    [key: string]: unknown;
}

export interface SharedData {
    name?: string;
    auth: Auth;
    flash?: FlashMessages;
    settings?: SystemSettingsShared;
    module_navigation?: ModuleNavigationGroup[];
    [key: string]: unknown;
}

export interface AppLayoutProps {
    title?: string;
    subtitle?: string;
    action?: ReactNode;
    breadcrumbs?: BreadcrumbItem[];
}
