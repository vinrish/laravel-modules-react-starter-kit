import { useSidebar } from '@/components/app-shell';
import AppLogo from '@/components/app-logo';
import NavUser from '@/components/nav-user';
import Breadcrumbs from '@/components/breadcrumbs';
import {
    getNavbarFrameClass,
    getNavbarHeightClass,
    getNavbarPositionClass,
    getNavbarThemeStyle,
} from '@/lib/navigation-appearance';
import type { BreadcrumbItem, SharedData } from '@/types';
import type { ReactNode } from 'react';
import { Menu } from 'lucide-react';
import { usePage } from '@inertiajs/react';

interface AppSidebarHeaderProps {
    breadcrumbs?: BreadcrumbItem[];
    children?: ReactNode;
}

export default function AppSidebarHeader({
    breadcrumbs,
    children,
}: AppSidebarHeaderProps) {
    const { toggleSidebar } = useSidebar();
    const { settings = {} } = usePage<SharedData>().props;
    const navbarLayout = settings.navbar_layout ?? 'attached';
    const navbarPosition = settings.navbar_position ?? 'top';
    const navbarBehavior = settings.navbar_behavior ?? 'automatic';
    const navbarDensity = settings.navbar_density ?? 'comfortable';
    const navbarTheme =
        settings.theme_design && settings.theme_design !== 'classic'
            ? 'default'
            : settings.navbar_theme;

    return (
        <header
            style={getNavbarThemeStyle(navbarTheme)}
            className={`isolate z-50 flex items-center justify-between bg-navbar text-navbar-foreground ${getNavbarPositionClass(navbarLayout, navbarPosition, navbarBehavior)} ${getNavbarFrameClass(navbarLayout, navbarPosition)} ${getNavbarHeightClass(navbarDensity)}`}
        >
            <div className="flex items-center gap-4">
                <button
                    type="button"
                    onClick={toggleSidebar}
                    className="rounded-lg p-2 text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus:outline-none lg:hidden"
                    aria-label="Toggle sidebar"
                >
                    <Menu className="h-5 w-5" />
                </button>

                <AppLogo />

                {breadcrumbs && breadcrumbs.length > 0 && (
                    <div className="hidden md:block">
                        <Breadcrumbs breadcrumbs={breadcrumbs} />
                    </div>
                )}
            </div>

            <div className="flex items-center gap-3">
                {children}
                <NavUser variant="navbar" />
            </div>
        </header>
    );
}
