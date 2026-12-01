import { useEffect } from 'react';
import { usePage } from '@inertiajs/react';
import type { SharedData } from '@/types';
import { applyTheme, type ThemeMode, type ThemeColor } from '@/lib/appearance';

export function useAppearance() {
    const { settings } = usePage<SharedData>().props;
    const currentTheme = (settings?.theme || 'system') as ThemeMode;
    const currentThemeColor = (settings?.theme_color ||
        'neutral') as ThemeColor;

    useEffect(() => {
        applyTheme(currentTheme, currentThemeColor);

        if (currentTheme === 'system' && typeof window !== 'undefined') {
            const mediaQuery = window.matchMedia(
                '(prefers-color-scheme: dark)',
            );
            const handleChange = () => {
                applyTheme('system', currentThemeColor);
            };

            mediaQuery.addEventListener('change', handleChange);
            return () => mediaQuery.removeEventListener('change', handleChange);
        }
    }, [currentTheme, currentThemeColor]);

    return {
        theme: currentTheme,
        themeColor: currentThemeColor,
        applyTheme,
    };
}
