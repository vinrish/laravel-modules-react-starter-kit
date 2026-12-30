import type { PropsWithChildren } from 'react';
import AppShell from '@/components/app-shell';
import AppSidebar from '@/components/app-sidebar';
import AppSidebarHeader from '@/components/app-sidebar-header';
import AppContent from '@/components/app-content';
import AppFooter from '@/components/app-footer';
import FlashMessage from '@/components/flash-message';
import Heading from '@/components/heading';
import { usePage } from '@inertiajs/react';
import type { AppLayoutProps, SharedData } from '@/types';
import { getNavbarReservedPaddingClass } from '@/lib/navigation-appearance';

export default function AppSidebarLayout({
    title,
    subtitle,
    action,
    breadcrumbs = [],
    children,
}: PropsWithChildren<AppLayoutProps>) {
    const { settings = {} } = usePage<SharedData>().props;
    const sidebarIsRight = settings.sidebar_position === 'right';
    const navbarAtBottom = settings.navbar_position === 'bottom';
    const navbarBottomPadding = getNavbarReservedPaddingClass(
        settings.navbar_layout ?? 'attached',
        settings.navbar_position ?? 'top',
        settings.navbar_density ?? 'comfortable',
    );
    const sidebarLayout = settings.sidebar_layout ?? 'attached';
    const contentLayoutClass =
        sidebarLayout === 'inset'
            ? 'lg:my-2 lg:rounded-2xl lg:bg-card/70 lg:shadow-xs'
            : '';
    const sidebarSeparation = settings.sidebar_content_divider ?? true;
    const sidebarSeparationClass = sidebarSeparation
        ? sidebarIsRight
            ? 'lg:border-r lg:border-sidebar-border'
            : 'lg:border-l lg:border-sidebar-border'
        : '';
    const sidebarGapClass =
        sidebarLayout === 'floating' || sidebarLayout === 'inset'
            ? 'lg:gap-3'
            : '';

    return (
        <AppShell variant="sidebar">
            {!navbarAtBottom && <AppSidebarHeader />}
            <div
                className={`flex flex-1 ${navbarBottomPadding} ${sidebarIsRight ? 'lg:flex-row-reverse' : ''} ${sidebarGapClass}`}
            >
                <AppSidebar />
                <div
                    className={`flex min-w-0 flex-1 flex-col ${sidebarSeparationClass}`}
                >
                    <AppContent
                        variant="sidebar"
                        className={contentLayoutClass}
                    >
                        <FlashMessage />
                        <Heading
                            title={title}
                            subtitle={subtitle}
                            action={action}
                            breadcrumbs={breadcrumbs}
                        />
                        {children}
                    </AppContent>
                    <AppFooter />
                </div>
            </div>
            {navbarAtBottom && <AppSidebarHeader />}
        </AppShell>
    );
}
