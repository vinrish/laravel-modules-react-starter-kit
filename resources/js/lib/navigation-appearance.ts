import type { CSSProperties } from 'react';

export type NavigationTheme =
    | 'default'
    | 'midnight'
    | 'slate'
    | 'ocean'
    | 'island'
    | 'aura';

export type NavigationLayout = 'attached' | 'floating' | 'inset';
export type NavigationPosition = 'top' | 'bottom';
export type NavigationBehavior = 'automatic' | 'static' | 'sticky' | 'fixed';
export type NavigationDensity = 'compact' | 'comfortable';

const navigationThemes: Record<
    Exclude<NavigationTheme, 'default'>,
    Record<string, string>
> = {
    midnight: {
        '--sidebar': '#111827',
        '--sidebar-foreground': '#f8fafc',
        '--sidebar-primary': '#3b82f6',
        '--sidebar-primary-foreground': '#ffffff',
        '--sidebar-accent': '#1f2937',
        '--sidebar-accent-foreground': '#f8fafc',
        '--sidebar-border': '#293548',
        '--sidebar-ring': '#60a5fa',
    },
    slate: {
        '--sidebar': '#e2e8f0',
        '--sidebar-foreground': '#0f172a',
        '--sidebar-primary': '#334155',
        '--sidebar-primary-foreground': '#ffffff',
        '--sidebar-accent': '#cbd5e1',
        '--sidebar-accent-foreground': '#0f172a',
        '--sidebar-border': '#cbd5e1',
        '--sidebar-ring': '#475569',
    },
    ocean: {
        '--sidebar': '#082f49',
        '--sidebar-foreground': '#f0f9ff',
        '--sidebar-primary': '#0ea5e9',
        '--sidebar-primary-foreground': '#082f49',
        '--sidebar-accent': '#164e63',
        '--sidebar-accent-foreground': '#ecfeff',
        '--sidebar-border': '#164e63',
        '--sidebar-ring': '#38bdf8',
    },
    island: {
        '--sidebar': '#eef5ff',
        '--sidebar-foreground': '#1e293b',
        '--sidebar-primary': '#3b6fd8',
        '--sidebar-primary-foreground': '#ffffff',
        '--sidebar-accent': '#dce9ff',
        '--sidebar-accent-foreground': '#1e3a8a',
        '--sidebar-border': '#cbdcf5',
        '--sidebar-ring': '#6b9af0',
    },
    aura: {
        '--sidebar': '#1b1726',
        '--sidebar-foreground': '#f4efff',
        '--sidebar-primary': '#a78bfa',
        '--sidebar-primary-foreground': '#1b1726',
        '--sidebar-accent': '#302641',
        '--sidebar-accent-foreground': '#f5f3ff',
        '--sidebar-border': '#40344f',
        '--sidebar-ring': '#c4b5fd',
    },
};

export function getNavigationThemeStyle(
    theme: string | undefined,
): CSSProperties | undefined {
    if (theme === undefined || theme === 'default') {
        return undefined;
    }

    return navigationThemes[
        theme as Exclude<NavigationTheme, 'default'>
    ] as CSSProperties;
}

export function getNavbarThemeStyle(
    theme: string | undefined,
): CSSProperties | undefined {
    if (theme === undefined || theme === 'default') {
        return undefined;
    }

    const navigationTheme =
        navigationThemes[theme as Exclude<NavigationTheme, 'default'>];

    return {
        '--navbar': navigationTheme['--sidebar'],
        '--navbar-foreground': navigationTheme['--sidebar-foreground'],
        '--navbar-primary': navigationTheme['--sidebar-primary'],
        '--navbar-primary-foreground':
            navigationTheme['--sidebar-primary-foreground'],
        '--navbar-accent': navigationTheme['--sidebar-accent'],
        '--navbar-accent-foreground':
            navigationTheme['--sidebar-accent-foreground'],
    } as CSSProperties;
}

export function getNavbarPositionClass(
    layout: NavigationLayout,
    position: NavigationPosition,
    behavior: NavigationBehavior,
): string {
    const resolvedBehavior =
        behavior === 'automatic'
            ? position === 'bottom'
                ? 'fixed'
                : 'sticky'
            : behavior;

    if (resolvedBehavior === 'static') {
        if (layout === 'floating') {
            return position === 'bottom' ? 'mx-3 mb-3' : 'mx-3 mt-3';
        }

        if (layout === 'inset') {
            return position === 'bottom' ? 'mx-2 mb-2' : 'mx-2 mt-2';
        }

        return '';
    }

    if (resolvedBehavior === 'sticky') {
        if (position === 'bottom') {
            if (layout === 'floating') {
                return 'sticky bottom-3 mx-3 mb-3';
            }

            if (layout === 'inset') {
                return 'sticky bottom-2 mx-2 mb-2';
            }

            return 'sticky bottom-0';
        }

        if (layout === 'floating') {
            return 'sticky top-3 mx-3 mt-3';
        }

        if (layout === 'inset') {
            return 'sticky top-2 mx-2 mt-2';
        }

        return 'sticky top-0';
    }

    if (position === 'bottom') {
        if (layout === 'floating') {
            return 'fixed inset-x-3 bottom-3';
        }

        if (layout === 'inset') {
            return 'fixed inset-x-2 bottom-2';
        }

        return 'fixed inset-x-0 bottom-0';
    }

    if (layout === 'floating') {
        return 'fixed inset-x-3 top-3';
    }

    if (layout === 'inset') {
        return 'fixed inset-x-2 top-2';
    }

    return 'fixed inset-x-0 top-0';
}

export function getNavbarFrameClass(
    layout: NavigationLayout,
    position: NavigationPosition,
): string {
    if (layout === 'floating') {
        return 'rounded-2xl border border-sidebar-border shadow-xl';
    }

    if (layout === 'inset') {
        return 'rounded-xl border border-sidebar-border shadow-sm';
    }

    return position === 'bottom'
        ? 'border-t border-sidebar-border'
        : 'border-b border-sidebar-border';
}

export function getNavbarHeightClass(density: NavigationDensity): string {
    return density === 'compact'
        ? 'h-12 px-3 sm:px-5'
        : 'h-16 px-4 sm:px-6 lg:px-8';
}

export function getNavbarReservedPaddingClass(
    layout: NavigationLayout,
    position: NavigationPosition,
    density: NavigationDensity,
    behavior: NavigationBehavior,
): string {
    const resolvedBehavior =
        behavior === 'automatic'
            ? position === 'bottom'
                ? 'fixed'
                : 'sticky'
            : behavior;

    if (resolvedBehavior !== 'fixed') {
        return '';
    }

    if (position === 'top') {
        if (density === 'compact') {
            if (layout === 'floating') {
                return 'pt-[3.75rem]';
            }

            if (layout === 'inset') {
                return 'pt-[3.5rem]';
            }

            return 'pt-12';
        }

        if (layout === 'floating') {
            return 'pt-[4.75rem]';
        }

        if (layout === 'inset') {
            return 'pt-[4.5rem]';
        }

        return 'pt-16';
    }

    if (density === 'compact') {
        if (layout === 'floating') {
            return 'pb-[3.75rem]';
        }

        if (layout === 'inset') {
            return 'pb-[3.5rem]';
        }

        return 'pb-12';
    }

    if (layout === 'floating') {
        return 'pb-[4.75rem]';
    }

    if (layout === 'inset') {
        return 'pb-[4.5rem]';
    }

    return 'pb-16';
}

export function getSidebarPositionStyle(
    sidebarLayout: NavigationLayout,
    navbarLayout: NavigationLayout,
    navbarPosition: NavigationPosition,
    navbarDensity: NavigationDensity,
    navbarBehavior: NavigationBehavior,
): CSSProperties {
    const navbarHeight = navbarDensity === 'compact' ? '3rem' : '4rem';
    const navbarInset =
        navbarLayout === 'floating'
            ? '0.75rem'
            : navbarLayout === 'inset'
              ? '0.5rem'
              : '0rem';
    const sidebarInset =
        sidebarLayout === 'floating'
            ? '0.75rem'
            : sidebarLayout === 'inset'
              ? '0.5rem'
              : '0rem';
    const sidebarTop =
        navbarPosition === 'top' && navbarBehavior !== 'static'
            ? `calc(${navbarHeight} + ${navbarInset} + ${sidebarInset})`
            : sidebarInset;
    const sidebarBottom =
        navbarPosition === 'bottom' && navbarBehavior !== 'static'
            ? `calc(${navbarHeight} + ${navbarInset} + ${sidebarInset})`
            : sidebarInset;

    return {
        '--sidebar-sticky-top': sidebarTop,
        '--sidebar-sticky-height': `calc(100dvh - ${sidebarTop} - ${sidebarBottom})`,
        '--sidebar-mobile-top':
            navbarPosition === 'bottom'
                ? '0px'
                : `calc(${navbarHeight} + ${navbarInset})`,
        '--sidebar-mobile-bottom':
            navbarPosition === 'bottom' && navbarBehavior !== 'static'
                ? `calc(${navbarHeight} + ${navbarInset})`
                : '0px',
    } as CSSProperties;
}
