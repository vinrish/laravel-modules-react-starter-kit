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
    const navbarBottomPadding = navbarAtBottom
        ? settings.navbar_density === 'compact'
            ? 'pb-12'
            : 'pb-16'
        : '';
    const contentLayoutClass =
        settings.sidebar_layout === 'inset'
            ? 'lg:my-2 lg:rounded-2xl lg:bg-card/70 lg:shadow-xs'
            : '';

    return (
        <AppShell variant="sidebar">
            {!navbarAtBottom && <AppSidebarHeader />}
            <div
                className={`flex flex-1 ${navbarBottomPadding} ${sidebarIsRight ? 'lg:flex-row-reverse' : ''}`}
            >
                <AppSidebar />
                <div className="flex min-w-0 flex-1 flex-col">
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
