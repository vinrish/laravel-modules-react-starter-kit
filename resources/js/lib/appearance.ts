export type ThemeMode = 'light' | 'dark' | 'system';
export type ThemeColor =
    | 'neutral'
    | 'blue'
    | 'emerald'
    | 'violet'
    | 'rose'
    | 'amber';

export type ThemeDesign =
    | 'classic'
    | 'island'
    | 'aura'
    | 'forest'
    | 'sunset'
    | 'custom';

export type PaletteMode = 'light' | 'dark';

export interface ThemePalette {
    background: string;
    foreground: string;
    surface: string;
    surface_foreground: string;
    border: string;
    sidebar: string;
    sidebar_foreground: string;
    navbar: string;
    navbar_foreground: string;
}

export interface ThemeCustomization {
    light: ThemePalette;
    dark: ThemePalette;
}

interface ThemeDesignPreset {
    label: string;
    description: string;
    light: ThemePalette;
    dark: ThemePalette;
}

export const themeDesignPresets: Record<
    Exclude<ThemeDesign, 'custom'>,
    ThemeDesignPreset
> = {
    classic: {
        label: 'Classic',
        description:
            'The familiar neutral interface with your chosen brand accent.',
        light: {
            background: '#FFFFFF',
            foreground: '#252525',
            surface: '#FFFFFF',
            surface_foreground: '#252525',
            border: '#E5E5E5',
            sidebar: '#FAFAFA',
            sidebar_foreground: '#252525',
            navbar: '#FAFAFA',
            navbar_foreground: '#252525',
        },
        dark: {
            background: '#18181B',
            foreground: '#FAFAFA',
            surface: '#27272A',
            surface_foreground: '#FAFAFA',
            border: '#3F3F46',
            sidebar: '#27272A',
            sidebar_foreground: '#FAFAFA',
            navbar: '#27272A',
            navbar_foreground: '#FAFAFA',
        },
    },
    island: {
        label: 'Island',
        description: 'Airy blue surfaces with soft, calm navigation contrast.',
        light: {
            background: '#F4F7FF',
            foreground: '#1B2B4A',
            surface: '#FFFFFF',
            surface_foreground: '#1B2B4A',
            border: '#D5E0F2',
            sidebar: '#EAF1FF',
            sidebar_foreground: '#27395C',
            navbar: '#DCE8FF',
            navbar_foreground: '#1E3A8A',
        },
        dark: {
            background: '#111827',
            foreground: '#E5EAF3',
            surface: '#1B2638',
            surface_foreground: '#E5EAF3',
            border: '#35445C',
            sidebar: '#17243A',
            sidebar_foreground: '#E5EAF3',
            navbar: '#1A2841',
            navbar_foreground: '#E5EAF3',
        },
    },
    aura: {
        label: 'Aura',
        description:
            'A lavender glow in light mode and a rich plum workspace in dark mode.',
        light: {
            background: '#FAF7FF',
            foreground: '#302344',
            surface: '#FFFFFF',
            surface_foreground: '#302344',
            border: '#E5DCF2',
            sidebar: '#F0E9FA',
            sidebar_foreground: '#3C2E52',
            navbar: '#E7DCF8',
            navbar_foreground: '#38264D',
        },
        dark: {
            background: '#171321',
            foreground: '#F4EFFF',
            surface: '#221B30',
            surface_foreground: '#F4EFFF',
            border: '#42364F',
            sidebar: '#21192E',
            sidebar_foreground: '#F4EFFF',
            navbar: '#30233E',
            navbar_foreground: '#F4EFFF',
        },
    },
    forest: {
        label: 'Forest',
        description: 'Natural sage surfaces with grounded green navigation.',
        light: {
            background: '#F5F8F2',
            foreground: '#213225',
            surface: '#FFFFFF',
            surface_foreground: '#213225',
            border: '#DCE6D7',
            sidebar: '#E8F0E4',
            sidebar_foreground: '#29412F',
            navbar: '#DFEADD',
            navbar_foreground: '#29412F',
        },
        dark: {
            background: '#121C17',
            foreground: '#E7F2E9',
            surface: '#1C2A22',
            surface_foreground: '#E7F2E9',
            border: '#35483A',
            sidebar: '#19261F',
            sidebar_foreground: '#E7F2E9',
            navbar: '#213328',
            navbar_foreground: '#E7F2E9',
        },
    },
    sunset: {
        label: 'Sunset',
        description:
            'Warm cream and terracotta tones that soften the workspace.',
        light: {
            background: '#FFF8F2',
            foreground: '#38251F',
            surface: '#FFFFFF',
            surface_foreground: '#38251F',
            border: '#F1E0D5',
            sidebar: '#FFF1E6',
            sidebar_foreground: '#4A3025',
            navbar: '#FFE6D4',
            navbar_foreground: '#4A3025',
        },
        dark: {
            background: '#211916',
            foreground: '#FFF0E8',
            surface: '#30231E',
            surface_foreground: '#FFF0E8',
            border: '#564038',
            sidebar: '#2C201B',
            sidebar_foreground: '#FFF0E8',
            navbar: '#39271F',
            navbar_foreground: '#FFF0E8',
        },
    },
};

const paletteProperties: Record<keyof ThemePalette, string> = {
    background: '--background',
    foreground: '--foreground',
    surface: '--card',
    surface_foreground: '--card-foreground',
    border: '--border',
    sidebar: '--sidebar',
    sidebar_foreground: '--sidebar-foreground',
    navbar: '--navbar',
    navbar_foreground: '--navbar-foreground',
};

const themeProperties = [
    ...Object.values(paletteProperties),
    '--popover',
    '--popover-foreground',
    '--secondary',
    '--secondary-foreground',
    '--muted',
    '--muted-foreground',
    '--accent',
    '--accent-foreground',
    '--input',
    '--ring',
    '--sidebar-primary',
    '--sidebar-primary-foreground',
    '--sidebar-accent',
    '--sidebar-accent-foreground',
    '--sidebar-border',
    '--sidebar-ring',
    '--navbar-primary',
    '--navbar-primary-foreground',
    '--navbar-accent',
    '--navbar-accent-foreground',
];

export function createThemeCustomization(value: unknown): ThemeCustomization {
    const customization =
        typeof value === 'object' && value !== null
            ? (value as Partial<ThemeCustomization>)
            : {};

    return {
        light: {
            ...themeDesignPresets.classic.light,
            ...(typeof customization.light === 'object'
                ? customization.light
                : {}),
        },
        dark: {
            ...themeDesignPresets.classic.dark,
            ...(typeof customization.dark === 'object'
                ? customization.dark
                : {}),
        },
    };
}

export function getThemeCustomizationForDesign(
    design: ThemeDesign,
    customization: ThemeCustomization,
): ThemeCustomization {
    if (design === 'custom') {
        return createThemeCustomization(customization);
    }

    return {
        light: { ...themeDesignPresets[design].light },
        dark: { ...themeDesignPresets[design].dark },
    };
}

export function applyTheme(
    theme: ThemeMode = 'system',
    themeColor: ThemeColor = 'neutral',
    design: ThemeDesign = 'classic',
    customization: ThemeCustomization = createThemeCustomization(undefined),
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
    root.setAttribute('data-theme-design', design);

    const mode: PaletteMode = isDark ? 'dark' : 'light';
    const palette =
        design === 'custom'
            ? createThemeCustomization(customization)[mode]
            : design === 'classic'
              ? null
              : themeDesignPresets[design][mode];

    if (palette === null) {
        themeProperties.forEach((property) =>
            root.style.removeProperty(property),
        );

        return;
    }

    Object.entries(palette).forEach(([key, value]) => {
        root.style.setProperty(
            paletteProperties[key as keyof ThemePalette],
            value,
        );
    });

    root.style.setProperty('--popover', palette.surface);
    root.style.setProperty('--popover-foreground', palette.surface_foreground);
    root.style.setProperty('--secondary', palette.surface);
    root.style.setProperty(
        '--secondary-foreground',
        palette.surface_foreground,
    );
    root.style.setProperty('--muted', palette.surface);
    root.style.setProperty('--muted-foreground', palette.surface_foreground);
    root.style.setProperty('--accent', palette.surface);
    root.style.setProperty('--accent-foreground', palette.surface_foreground);
    root.style.setProperty('--input', palette.border);
    root.style.setProperty('--ring', 'var(--primary)');
    root.style.setProperty('--sidebar-primary', 'var(--primary)');
    root.style.setProperty(
        '--sidebar-primary-foreground',
        'var(--primary-foreground)',
    );
    root.style.setProperty('--sidebar-accent', palette.surface);
    root.style.setProperty(
        '--sidebar-accent-foreground',
        palette.surface_foreground,
    );
    root.style.setProperty('--sidebar-border', palette.border);
    root.style.setProperty('--sidebar-ring', 'var(--primary)');
    root.style.setProperty('--navbar-primary', 'var(--primary)');
    root.style.setProperty(
        '--navbar-primary-foreground',
        'var(--primary-foreground)',
    );
    root.style.setProperty('--navbar-accent', palette.surface);
    root.style.setProperty(
        '--navbar-accent-foreground',
        palette.surface_foreground,
    );
}
