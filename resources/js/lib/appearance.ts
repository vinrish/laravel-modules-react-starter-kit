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
    | 'materialize'
    | 'rosewood'
    | 'catppuccin-mocha'
    | 'nord'
    | 'graphite'
    | 'teal'
    | 'workplace'
    | 'emerald'
    | 'custom';

export type ThemeSkin = 'default' | 'bordered';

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
        description: 'Airy blue-gray surfaces with calm, layered navigation.',
        light: {
            background: '#F5F7FC',
            foreground: '#1B2B4A',
            surface: '#FFFFFF',
            surface_foreground: '#1B2B4A',
            border: '#DCE4F0',
            sidebar: '#EBF0F8',
            sidebar_foreground: '#263650',
            navbar: '#E0E8F4',
            navbar_foreground: '#263650',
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
    workplace: {
        label: 'Workplace',
        description:
            'A polished blue-gray light workspace with a deep navy and charcoal dark palette.',
        light: {
            background: '#EEF2F7',
            foreground: '#17223A',
            surface: '#FFFFFF',
            surface_foreground: '#17223A',
            border: '#D8E0EB',
            sidebar: '#E8EDF5',
            sidebar_foreground: '#1C2A45',
            navbar: '#F5F7FA',
            navbar_foreground: '#1C2A45',
        },
        dark: {
            background: '#090A17',
            foreground: '#F1F2FA',
            surface: '#19191B',
            surface_foreground: '#F1F2FA',
            border: '#38383F',
            sidebar: '#101B48',
            sidebar_foreground: '#E8EBFF',
            navbar: '#11172E',
            navbar_foreground: '#E8EBFF',
        },
    },
    aura: {
        label: 'Aura',
        description:
            'Soft lavender surfaces in light mode and a rich plum workspace in dark mode.',
        light: {
            background: '#F8F6FB',
            foreground: '#352A45',
            surface: '#FFFFFF',
            surface_foreground: '#352A45',
            border: '#E7E0EF',
            sidebar: '#F0EBF6',
            sidebar_foreground: '#3B304A',
            navbar: '#E7DFF0',
            navbar_foreground: '#3B304A',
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
        description:
            'Natural sage surfaces with composed, tonal green navigation.',
        light: {
            background: '#F5F8F5',
            foreground: '#22352B',
            surface: '#FFFFFF',
            surface_foreground: '#22352B',
            border: '#DBE5DB',
            sidebar: '#E9F0E8',
            sidebar_foreground: '#294032',
            navbar: '#DDE8DC',
            navbar_foreground: '#294032',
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
    emerald: {
        label: 'Emerald',
        description:
            'Fresh jade surfaces pair with refined emerald navigation in both modes.',
        light: {
            background: '#F4F8F5',
            foreground: '#1D3A2C',
            surface: '#FFFFFF',
            surface_foreground: '#1D3A2C',
            border: '#D7E6DC',
            sidebar: '#E4F0E8',
            sidebar_foreground: '#264735',
            navbar: '#D5E9DD',
            navbar_foreground: '#1F412F',
        },
        dark: {
            background: '#101C17',
            foreground: '#DDF4E6',
            surface: '#192820',
            surface_foreground: '#DDF4E6',
            border: '#2D4939',
            sidebar: '#064E3B',
            sidebar_foreground: '#DDF4E6',
            navbar: '#053B2E',
            navbar_foreground: '#ECFDF5',
        },
    },
    sunset: {
        label: 'Sunset',
        description:
            'Warm cream and muted terracotta tones for a welcoming workspace.',
        light: {
            background: '#FCF7F2',
            foreground: '#3D2D24',
            surface: '#FFFFFF',
            surface_foreground: '#3D2D24',
            border: '#EFE0D4',
            sidebar: '#F7EDE3',
            sidebar_foreground: '#49362A',
            navbar: '#F1E0D1',
            navbar_foreground: '#49362A',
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
    materialize: {
        label: 'Materialize',
        description:
            'Periwinkle navigation and crisp surfaces bring a polished modern feel.',
        light: {
            background: '#F6F7FB',
            foreground: '#2E3045',
            surface: '#FFFFFF',
            surface_foreground: '#2E3045',
            border: '#DFE2EF',
            sidebar: '#EBECF5',
            sidebar_foreground: '#34364E',
            navbar: '#E0E2F0',
            navbar_foreground: '#34364E',
        },
        dark: {
            background: '#191B2A',
            foreground: '#E8E9F2',
            surface: '#222437',
            surface_foreground: '#E8E9F2',
            border: '#383B54',
            sidebar: '#252842',
            sidebar_foreground: '#E8E9F2',
            navbar: '#303454',
            navbar_foreground: '#F4F4FC',
        },
    },
    rosewood: {
        label: 'Rosewood',
        description:
            'Soft rose navigation frames warm pale surfaces and a plum-toned dark mode.',
        light: {
            background: '#FBF7F9',
            foreground: '#3B2934',
            surface: '#FFFFFF',
            surface_foreground: '#3B2934',
            border: '#EBDDE5',
            sidebar: '#F3E9EF',
            sidebar_foreground: '#48333F',
            navbar: '#E8D9E3',
            navbar_foreground: '#48333F',
        },
        dark: {
            background: '#1C151B',
            foreground: '#F4EAF0',
            surface: '#2A2029',
            surface_foreground: '#F4EAF0',
            border: '#473541',
            sidebar: '#2B1D29',
            sidebar_foreground: '#F4EAF0',
            navbar: '#3D2738',
            navbar_foreground: '#FFF5F9',
        },
    },
    'catppuccin-mocha': {
        label: 'Catppuccin Mocha',
        description:
            'Catppuccin Mocha in dark mode, paired with the soft Latte palette in light mode.',
        light: {
            background: '#F4F5F8',
            foreground: '#4C4F69',
            surface: '#FFFFFF',
            surface_foreground: '#4C4F69',
            border: '#DADDE7',
            sidebar: '#ECEEF4',
            sidebar_foreground: '#4C4F69',
            navbar: '#E3E6EF',
            navbar_foreground: '#4C4F69',
        },
        dark: {
            background: '#1E1E2E',
            foreground: '#CDD6F4',
            surface: '#313244',
            surface_foreground: '#CDD6F4',
            border: '#45475A',
            sidebar: '#181825',
            sidebar_foreground: '#CDD6F4',
            navbar: '#11111B',
            navbar_foreground: '#CDD6F4',
        },
    },
    nord: {
        label: 'Nord',
        description:
            'A crisp arctic palette with calm blue-gray layers and clear surfaces.',
        light: {
            background: '#F2F5F9',
            foreground: '#2E3440',
            surface: '#FFFFFF',
            surface_foreground: '#2E3440',
            border: '#D9E0EA',
            sidebar: '#E9EEF5',
            sidebar_foreground: '#2E3440',
            navbar: '#DDE5EF',
            navbar_foreground: '#2E3440',
        },
        dark: {
            background: '#2E3440',
            foreground: '#ECEFF4',
            surface: '#3B4252',
            surface_foreground: '#ECEFF4',
            border: '#4C566A',
            sidebar: '#272D39',
            sidebar_foreground: '#E5E9F0',
            navbar: '#3B4252',
            navbar_foreground: '#ECEFF4',
        },
    },
    graphite: {
        label: 'Graphite',
        description:
            'A polished slate workspace with subtle, low-distraction navigation contrast.',
        light: {
            background: '#F4F5F7',
            foreground: '#252B33',
            surface: '#FFFFFF',
            surface_foreground: '#252B33',
            border: '#DDE1E7',
            sidebar: '#ECEFF2',
            sidebar_foreground: '#303740',
            navbar: '#E1E5EA',
            navbar_foreground: '#303740',
        },
        dark: {
            background: '#171B21',
            foreground: '#E7EBF0',
            surface: '#222831',
            surface_foreground: '#E7EBF0',
            border: '#343D48',
            sidebar: '#1C232B',
            sidebar_foreground: '#E7EBF0',
            navbar: '#252E38',
            navbar_foreground: '#E7EBF0',
        },
    },
    teal: {
        label: 'Teal',
        description:
            'Calm sea-glass surfaces pair with composed teal navigation in both modes.',
        light: {
            background: '#F3F8F7',
            foreground: '#1D3B3B',
            surface: '#FFFFFF',
            surface_foreground: '#1D3B3B',
            border: '#D5E4E1',
            sidebar: '#E4EFED',
            sidebar_foreground: '#294543',
            navbar: '#D6E7E3',
            navbar_foreground: '#23413F',
        },
        dark: {
            background: '#101D1E',
            foreground: '#DCEBE9',
            surface: '#172829',
            surface_foreground: '#DCEBE9',
            border: '#2D4949',
            sidebar: '#123536',
            sidebar_foreground: '#DCEBE9',
            navbar: '#0D282B',
            navbar_foreground: '#E6F4F1',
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
    skin: ThemeSkin = 'default',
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
    root.setAttribute('data-theme-skin', skin);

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
