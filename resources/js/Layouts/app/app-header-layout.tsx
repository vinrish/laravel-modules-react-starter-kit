import type { PropsWithChildren } from 'react';
import AppShell from '@/components/app-shell';
import AppHeader from '@/components/app-header';
import AppContent from '@/components/app-content';
import AppFooter from '@/components/app-footer';
import FlashMessage from '@/components/flash-message';
import Heading from '@/components/heading';
import { usePage } from '@inertiajs/react';
import type { AppLayoutProps, SharedData } from '@/types';
import { getNavbarReservedPaddingClass } from '@/lib/navigation-appearance';

export default function AppHeaderLayout({
    title,
    subtitle,
    action,
    breadcrumbs = [],
    children,
}: PropsWithChildren<AppLayoutProps>) {
    const { settings = {} } = usePage<SharedData>().props;
    const navbarAtBottom = settings.navbar_position === 'bottom';
    const navbarPosition = settings.navbar_position ?? 'top';
    const navbarLayout = settings.navbar_layout ?? 'attached';
    const navbarDensity = settings.navbar_density ?? 'comfortable';
    const navbarBehavior = settings.navbar_behavior ?? 'automatic';
    const navbarReservedPadding = getNavbarReservedPaddingClass(
        navbarLayout,
        navbarPosition,
        navbarDensity,
        navbarBehavior,
    );

    return (
        <AppShell variant="header">
            {!navbarAtBottom && <AppHeader />}
            <div className={`flex flex-1 flex-col ${navbarReservedPadding}`}>
                <AppContent variant="header">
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
            {navbarAtBottom && <AppHeader />}
        </AppShell>
    );
}
