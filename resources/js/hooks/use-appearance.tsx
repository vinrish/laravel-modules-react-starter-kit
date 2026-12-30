import { useEffect, useMemo } from 'react';
import { usePage } from '@inertiajs/react';
import type { SharedData } from '@/types';
import {
    applyTheme,
    createThemeCustomization,
    type ThemeColor,
    type ThemeDesign,
    type ThemeMode,
    type ThemeSkin,
} from '@/lib/appearance';

export function useAppearance() {
    const { settings } = usePage<SharedData>().props;
    const currentTheme = (settings?.theme || 'system') as ThemeMode;
    const currentThemeColor = (settings?.theme_color ||
        'neutral') as ThemeColor;
    const currentThemeDesign = (settings?.theme_design ||
        'classic') as ThemeDesign;
    const currentThemeSkin = (settings?.theme_skin || 'default') as ThemeSkin;
    const currentThemeCustomization = useMemo(
        () => createThemeCustomization(settings?.theme_customization),
        [settings?.theme_customization],
    );

    useEffect(() => {
        applyTheme(
            currentTheme,
            currentThemeColor,
            currentThemeDesign,
            currentThemeCustomization,
            currentThemeSkin,
        );

        if (currentTheme === 'system' && typeof window !== 'undefined') {
            const mediaQuery = window.matchMedia(
                '(prefers-color-scheme: dark)',
            );
            const handleChange = () => {
                applyTheme(
                    'system',
                    currentThemeColor,
                    currentThemeDesign,
                    currentThemeCustomization,
                    currentThemeSkin,
                );
            };

            mediaQuery.addEventListener('change', handleChange);
            return () => mediaQuery.removeEventListener('change', handleChange);
        }
    }, [
        currentTheme,
        currentThemeColor,
        currentThemeDesign,
        currentThemeCustomization,
        currentThemeSkin,
    ]);

    return {
        theme: currentTheme,
        themeColor: currentThemeColor,
        applyTheme,
    };
}
