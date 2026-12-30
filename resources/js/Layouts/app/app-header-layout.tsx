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
    const navbarBottomPadding = getNavbarReservedPaddingClass(
        settings.navbar_layout ?? 'attached',
        settings.navbar_position ?? 'top',
        settings.navbar_density ?? 'comfortable',
    );

    return (
        <AppShell variant="header">
            {!navbarAtBottom && <AppHeader />}
            <div className={`flex flex-1 flex-col ${navbarBottomPadding}`}>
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
