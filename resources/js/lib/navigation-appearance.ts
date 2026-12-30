import type { CSSProperties } from 'react';

export type NavigationTheme =
    | 'default'
    | 'midnight'
    | 'slate'
    | 'ocean'
    | 'island'
    | 'aura';

const navigationThemes: Record<Exclude<NavigationTheme, 'default'>, CSSProperties> = {
    midnight: {
        '--sidebar': '#111827',
        '--sidebar-foreground': '#f8fafc',
        '--sidebar-primary': '#3b82f6',
        '--sidebar-primary-foreground': '#ffffff',
        '--sidebar-accent': '#1f2937',
        '--sidebar-accent-foreground': '#f8fafc',
        '--sidebar-border': '#293548',
        '--sidebar-ring': '#60a5fa',
    } as CSSProperties,
    slate: {
        '--sidebar': '#e2e8f0',
        '--sidebar-foreground': '#0f172a',
        '--sidebar-primary': '#334155',
        '--sidebar-primary-foreground': '#ffffff',
        '--sidebar-accent': '#cbd5e1',
        '--sidebar-accent-foreground': '#0f172a',
        '--sidebar-border': '#cbd5e1',
        '--sidebar-ring': '#475569',
    } as CSSProperties,
    ocean: {
        '--sidebar': '#082f49',
        '--sidebar-foreground': '#f0f9ff',
        '--sidebar-primary': '#0ea5e9',
        '--sidebar-primary-foreground': '#082f49',
        '--sidebar-accent': '#164e63',
        '--sidebar-accent-foreground': '#ecfeff',
        '--sidebar-border': '#164e63',
        '--sidebar-ring': '#38bdf8',
    } as CSSProperties,
    island: {
        '--sidebar': '#eef5ff',
        '--sidebar-foreground': '#1e293b',
        '--sidebar-primary': '#3b6fd8',
        '--sidebar-primary-foreground': '#ffffff',
        '--sidebar-accent': '#dce9ff',
        '--sidebar-accent-foreground': '#1e3a8a',
        '--sidebar-border': '#cbdcf5',
        '--sidebar-ring': '#6b9af0',
    } as CSSProperties,
    aura: {
        '--sidebar': '#1b1726',
        '--sidebar-foreground': '#f4efff',
        '--sidebar-primary': '#a78bfa',
        '--sidebar-primary-foreground': '#1b1726',
        '--sidebar-accent': '#302641',
        '--sidebar-accent-foreground': '#f5f3ff',
        '--sidebar-border': '#40344f',
        '--sidebar-ring': '#c4b5fd',
    } as CSSProperties,
};

export function getNavigationThemeStyle(
    theme: string | undefined,
): CSSProperties | undefined {
    if (theme === undefined || theme === 'default') {
        return undefined;
    }

    return navigationThemes[theme as Exclude<NavigationTheme, 'default'>];
}