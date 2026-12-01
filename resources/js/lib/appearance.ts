export type ThemeMode = 'light' | 'dark' | 'system';
export type ThemeColor =
    | 'neutral'
    | 'blue'
    | 'emerald'
    | 'violet'
    | 'rose'
    | 'amber';

export function applyTheme(
    theme: ThemeMode = 'system',
    themeColor: ThemeColor = 'neutral',
): void {
    if (typeof window === 'undefined') {
        return;
    }

    const root = document.documentElement;
    const isDark =
        theme === 'dark' ||
        (theme === 'system' &&
            window.matchMedia('(prefers-color-scheme: dark)').matches);

    if (isDark) {
        root.classList.add('dark');
    } else {
        root.classList.remove('dark');
    }

    root.setAttribute('data-theme', theme);
    root.setAttribute('data-theme-color', themeColor || 'neutral');
}
