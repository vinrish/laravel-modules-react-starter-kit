import type { WebsiteSectionTheme } from '../types/website';

export const WEBSITE_SECTION_THEME_OPTIONS: {
    value: WebsiteSectionTheme;
    label: string;
}[] = [
    { value: 'default', label: 'Site default' },
    { value: 'primary', label: 'Primary accent' },
    { value: 'ocean', label: 'Ocean blue' },
    { value: 'forest', label: 'Forest green' },
    { value: 'violet', label: 'Violet' },
    { value: 'sunset', label: 'Warm amber' },
];

const WEBSITE_SECTION_THEME_STYLES: Record<
    WebsiteSectionTheme,
    { section: string; badge: string }
> = {
    default: {
        section: 'border-border bg-muted/40',
        badge: 'bg-primary/10 text-primary',
    },
    primary: {
        section:
            'border-primary/30 bg-primary/10 dark:border-primary/40 dark:bg-primary/20',
        badge: 'bg-primary/10 text-primary',
    },
    ocean: {
        section:
            'border-sky-300 bg-sky-100 dark:border-sky-800 dark:bg-sky-950/70',
        badge: 'bg-sky-100 text-sky-800 dark:bg-sky-900/70 dark:text-sky-200',
    },
    forest: {
        section:
            'border-emerald-300 bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/70',
        badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/70 dark:text-emerald-200',
    },
    violet: {
        section:
            'border-violet-300 bg-violet-100 dark:border-violet-800 dark:bg-violet-950/70',
        badge: 'bg-violet-100 text-violet-800 dark:bg-violet-900/70 dark:text-violet-200',
    },
    sunset: {
        section:
            'border-amber-300 bg-amber-100 dark:border-amber-800 dark:bg-amber-950/70',
        badge: 'bg-amber-100 text-amber-900 dark:bg-amber-900/70 dark:text-amber-200',
    },
};

export function getWebsiteSectionThemeStyles(theme?: string | null): {
    section: string;
    badge: string;
} {
    if (
        theme &&
        Object.prototype.hasOwnProperty.call(
            WEBSITE_SECTION_THEME_STYLES,
            theme,
        )
    ) {
        return WEBSITE_SECTION_THEME_STYLES[theme as WebsiteSectionTheme];
    }

    return WEBSITE_SECTION_THEME_STYLES.default;
}
