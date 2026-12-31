import { useState, useEffect } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { update as updateSystemSettings } from '@/routes/admin/settings';
import {
    challenge as challengePreview,
    recovery as recoveryPreview,
} from '@/routes/two-factor/preview';
import type { SidebarNavigationGroup } from '@/types';
import {
    applyTheme,
    createThemeCustomization,
    getThemeCustomizationForDesign,
    themeDesignPresets,
    type PaletteMode,
    type ThemeColor,
    type ThemeCustomization,
    type ThemeDesign,
    type ThemePalette,
    type ThemeSkin,
} from '@/lib/appearance';
import type {
    LanguageOption,
    PaginatedData,
    SettingStats,
    SettingsFilters,
    SystemSettings,
    WhitelistedIp,
} from '../../types';
import {
    ShieldCheck,
    Palette,
    Languages,
    Plus,
    Search,
    Trash2,
    Edit3,
    CheckCircle,
    Laptop,
    Sun,
    Moon,
    Clock,
    Globe,
    Lock,
    Unlock,
    KeyRound,
    ArrowDown,
    ArrowUp,
    Boxes,
    PanelTop,
    Copy,
    Check,
    Sparkles,
    X,
} from 'lucide-react';

interface IndexProps {
    settings: SystemSettings;
    googleLoginConfigured: boolean;
    sidebarNavigation: SidebarNavigationGroup[];
    whitelistedIps: PaginatedData<WhitelistedIp>;
    stats: SettingStats;
    languages: LanguageOption[];
    timezones: string[];
    currentIp: string;
    filters: SettingsFilters;
}

const navbarItemChoices = [
    { id: 'home', title: 'Home', audience: 'Non-admin users' },
    {
        id: 'admin-dashboard',
        title: 'Admin Dashboard',
        audience: 'Administrators',
    },
    { id: 'roles', title: 'Roles', audience: 'Users with role access' },
    {
        id: 'permissions',
        title: 'Permissions',
        audience: 'Users with role access',
    },
    {
        id: 'create-role',
        title: 'Create Role',
        audience: 'Users who can create roles',
    },
] as const;

const themePaletteFields: Array<{
    key: keyof ThemePalette;
    label: string;
}> = [
    { key: 'background', label: 'Page background' },
    { key: 'foreground', label: 'Page text' },
    { key: 'surface', label: 'Cards and menus' },
    { key: 'surface_foreground', label: 'Card and menu text' },
    { key: 'border', label: 'Borders' },
    { key: 'sidebar', label: 'Sidebar background' },
    { key: 'sidebar_foreground', label: 'Sidebar text' },
    { key: 'navbar', label: 'Navbar background' },
    { key: 'navbar_foreground', label: 'Navbar text' },
];

const themeSkinChoices: Array<{
    id: ThemeSkin;
    label: string;
    description: string;
}> = [
    {
        id: 'default',
        label: 'Default',
        description: 'Soft, familiar surface edges.',
    },
    {
        id: 'bordered',
        label: 'Bordered',
        description: 'Sharper outlines around navigation and content.',
    },
];

export default function Index({
    settings,
    googleLoginConfigured,
    sidebarNavigation,
    whitelistedIps,
    // stats,
    languages,
    timezones,
    currentIp,
    filters,
}: IndexProps) {
    const [activeTab, setActiveTab] = useState<
        'ips' | 'theme' | 'language' | 'sidebar' | 'navbar' | 'authentication'
    >('ips');
    const [search, setSearch] = useState(filters.search || '');
    const [selectedStatus, setSelectedStatus] = useState(filters.status || '');
    const [copiedIp, setCopiedIp] = useState<string | null>(null);
    const [editingPaletteMode, setEditingPaletteMode] =
        useState<PaletteMode>('light');
    const themeCustomization =
        settings.theme_customization &&
        Object.keys(settings.theme_customization).length > 0
            ? createThemeCustomization(settings.theme_customization)
            : getThemeCustomizationForDesign(
                  settings.theme_design || 'classic',
                  createThemeCustomization(undefined),
              );

    // Modal state for Add/Edit IP
    const [isIpModalOpen, setIsIpModalOpen] = useState(false);
    const [editingIp, setEditingIp] = useState<WhitelistedIp | null>(null);

    // IP form
    const ipForm = useForm({
        ip_address: '',
        label: '',
        description: '',
        is_active: true,
    });

    const authForm = useForm({
        auth_layout: settings.auth_layout || 'centered',
        google_login_enabled: settings.google_login_enabled ?? false,
    });

    // Theme form
    const themeForm = useForm({
        theme: settings.theme || 'system',
        theme_color: settings.theme_color || 'neutral',
        theme_design: settings.theme_design || 'classic',
        theme_skin: settings.theme_skin || 'default',
        theme_customization: themeCustomization,
    });

    useEffect(() => {
        themeForm.setData({
            theme: settings.theme || 'system',
            theme_color: settings.theme_color || 'neutral',
            theme_design: settings.theme_design || 'classic',
            theme_skin: settings.theme_skin || 'default',
            theme_customization: themeCustomization,
        });
    }, [
        settings.theme,
        settings.theme_color,
        settings.theme_design,
        settings.theme_skin,
        settings.theme_customization,
    ]);

    // Localization form
    const languageForm = useForm({
        language: settings.language || 'en',
        fallback_language: settings.fallback_language || 'en',
        timezone: settings.timezone || 'UTC',
        date_format: settings.date_format || 'YYYY-MM-DD',
        time_format: settings.time_format || '24h',
    });

    const availableSectionIds = sidebarNavigation.map((section) => section.id);
    const availableItemIds = sidebarNavigation.flatMap((section) =>
        section.items.map((item) => item.id),
    );
    const normalizedOrder = (
        savedOrder: string[],
        availableOrder: string[],
    ) => {
        const availableIds = new Set(availableOrder);
        const savedIds = [...new Set(savedOrder)].filter((id) =>
            availableIds.has(id),
        );

        return [
            ...savedIds,
            ...availableOrder.filter((id) => !savedIds.includes(id)),
        ];
    };

    const sidebarForm = useForm({
        sidebar_theme: settings.sidebar_theme || 'default',
        sidebar_layout: settings.sidebar_layout || 'attached',
        sidebar_position: settings.sidebar_position || 'left',
        sidebar_font_size: settings.sidebar_font_size || 'compact',
        sidebar_content_divider: settings.sidebar_content_divider ?? true,
        sidebar_section_order: normalizedOrder(
            settings.sidebar_section_order || [],
            availableSectionIds,
        ),
        sidebar_item_order: normalizedOrder(
            settings.sidebar_item_order || [],
            availableItemIds,
        ),
    });
    const navbarForm = useForm({
        navbar_theme: settings.navbar_theme || 'default',
        navbar_layout: settings.navbar_layout || 'attached',
        navbar_position: settings.navbar_position || 'top',
        navbar_behavior: settings.navbar_behavior || 'automatic',
        navbar_density: settings.navbar_density || 'comfortable',
        navbar_item_order: normalizedOrder(
            settings.navbar_item_order || [],
            navbarItemChoices.map((item) => item.id),
        ),
    });

    const handleCopyIp = async (ip: string) => {
        await navigator.clipboard.writeText(ip);
        setCopiedIp(ip);
        setTimeout(() => setCopiedIp(null), 2000);
    };

    const handleOpenAddIp = (prefilledIp?: string, prefilledLabel?: string) => {
        setEditingIp(null);
        ipForm.setData({
            ip_address: prefilledIp || '',
            label: prefilledLabel || '',
            description: '',
            is_active: true,
        });
        ipForm.clearErrors();
        setIsIpModalOpen(true);
    };

    const handleOpenEditIp = (ip: WhitelistedIp) => {
        setEditingIp(ip);
        ipForm.setData({
            ip_address: ip.ip_address,
            label: ip.label,
            description: ip.description || '',
            is_active: ip.is_active,
        });
        ipForm.clearErrors();
        setIsIpModalOpen(true);
    };

    const handleCloseIpModal = () => {
        setIsIpModalOpen(false);
        setEditingIp(null);
        ipForm.reset();
        ipForm.clearErrors();
    };

    const handleIpFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (editingIp) {
            ipForm.put(`/admin/settings/ips/${editingIp.id}`, {
                preserveScroll: true,
                onSuccess: () => handleCloseIpModal(),
            });
        } else {
            ipForm.post('/admin/settings/ips', {
                preserveScroll: true,
                onSuccess: () => handleCloseIpModal(),
            });
        }
    };

    const handleToggleIpStatus = (ip: WhitelistedIp) => {
        router.patch(
            `/admin/settings/ips/${ip.id}/toggle`,
            {},
            {
                preserveScroll: true,
            },
        );
    };

    const handleDeleteIp = (ip: WhitelistedIp) => {
        if (
            window.confirm(
                `Are you sure you want to remove "${ip.ip_address}" from the whitelist?`,
            )
        ) {
            router.delete(`/admin/settings/ips/${ip.id}`, {
                preserveScroll: true,
            });
        }
    };

    const handleToggleGlobalWhitelist = () => {
        const nextState = !settings.ip_whitelist_enabled;
        const confirmMsg = nextState
            ? 'Enabling IP whitelisting will restrict access to authorized IP addresses only. Ensure your current IP is whitelisted first. Proceed?'
            : 'Disabling IP whitelisting will allow traffic from any IP address. Proceed?';

        if (window.confirm(confirmMsg)) {
            router.post(
                '/admin/settings/ips/toggle-whitelist',
                {
                    enabled: nextState,
                },
                {
                    preserveScroll: true,
                },
            );
        }
    };

    const handleFilterChange = (newFilters: {
        search?: string;
        status?: string;
    }) => {
        const query: Record<string, string> = {};

        const searchVal =
            newFilters.search !== undefined ? newFilters.search : search;
        const statusVal =
            newFilters.status !== undefined
                ? newFilters.status
                : selectedStatus;

        if (searchVal) query.search = searchVal;
        if (statusVal && statusVal !== 'all') query.status = statusVal;

        router.get('/admin/settings', query, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleFilterChange({ search });
    };

    const handleSelectTheme = (newTheme: 'light' | 'dark' | 'system') => {
        themeForm.setData('theme', newTheme);
        applyTheme(
            newTheme,
            themeForm.data.theme_color as ThemeColor,
            themeForm.data.theme_design as ThemeDesign,
            themeForm.data.theme_customization,
            themeForm.data.theme_skin as ThemeSkin,
        );
    };

    const handleSelectThemeColor = (newColor: ThemeColor) => {
        themeForm.setData('theme_color', newColor);
        applyTheme(
            themeForm.data.theme,
            newColor,
            themeForm.data.theme_design as ThemeDesign,
            themeForm.data.theme_customization,
            themeForm.data.theme_skin as ThemeSkin,
        );
    };

    const handleSelectThemeDesign = (design: ThemeDesign) => {
        const customization = themeForm.data.theme_customization;

        themeForm.setData('theme_design', design);
        themeForm.setData('theme_customization', customization);
        applyTheme(
            themeForm.data.theme,
            themeForm.data.theme_color as ThemeColor,
            design,
            customization,
            themeForm.data.theme_skin as ThemeSkin,
        );
    };

    const handleSelectThemeSkin = (skin: ThemeSkin) => {
        themeForm.setData('theme_skin', skin);
        applyTheme(
            themeForm.data.theme,
            themeForm.data.theme_color as ThemeColor,
            themeForm.data.theme_design as ThemeDesign,
            themeForm.data.theme_customization,
            skin,
        );
    };

    const handleUpdateThemePalette = (
        field: keyof ThemePalette,
        color: string,
    ) => {
        const customization: ThemeCustomization = {
            ...themeForm.data.theme_customization,
            [editingPaletteMode]: {
                ...themeForm.data.theme_customization[editingPaletteMode],
                [field]: color,
            },
        };

        themeForm.setData('theme_design', 'custom');
        themeForm.setData('theme_customization', customization);
        applyTheme(
            themeForm.data.theme,
            themeForm.data.theme_color as ThemeColor,
            'custom',
            customization,
            themeForm.data.theme_skin as ThemeSkin,
        );
    };

    const handleSaveTheme = (e: React.FormEvent) => {
        e.preventDefault();
        themeForm.post('/admin/settings', {
            preserveScroll: true,
            onSuccess: () => {
                applyTheme(
                    themeForm.data.theme,
                    themeForm.data.theme_color as ThemeColor,
                    themeForm.data.theme_design as ThemeDesign,
                    themeForm.data.theme_customization,
                    themeForm.data.theme_skin as ThemeSkin,
                );
            },
        });
    };

    const handleSaveLanguage = (e: React.FormEvent) => {
        e.preventDefault();
        languageForm.post('/admin/settings', {
            preserveScroll: true,
        });
    };

    const handleMoveSidebarSection = (index: number, direction: -1 | 1) => {
        const targetIndex = index + direction;

        if (
            targetIndex < 0 ||
            targetIndex >= sidebarForm.data.sidebar_section_order.length
        ) {
            return;
        }

        const sectionOrder = [...sidebarForm.data.sidebar_section_order];
        [sectionOrder[index], sectionOrder[targetIndex]] = [
            sectionOrder[targetIndex],
            sectionOrder[index],
        ];
        sidebarForm.setData('sidebar_section_order', sectionOrder);
    };

    const orderedItemsForSection = (section: SidebarNavigationGroup) => {
        const itemPositions = new Map(
            sidebarForm.data.sidebar_item_order.map((id, index) => [id, index]),
        );

        return [...section.items].sort(
            (first, second) =>
                (itemPositions.get(first.id) ?? Number.MAX_SAFE_INTEGER) -
                (itemPositions.get(second.id) ?? Number.MAX_SAFE_INTEGER),
        );
    };

    const orderedSidebarSections = sidebarForm.data.sidebar_section_order
        .map((sectionId) =>
            sidebarNavigation.find((section) => section.id === sectionId),
        )
        .filter((section): section is SidebarNavigationGroup => !!section);

    const handleMoveSidebarItem = (
        sectionId: string,
        index: number,
        direction: -1 | 1,
    ) => {
        const section = sidebarNavigation.find((item) => item.id === sectionId);
        if (!section) {
            return;
        }

        const sectionItems = orderedItemsForSection(section);
        const targetIndex = index + direction;

        if (targetIndex < 0 || targetIndex >= sectionItems.length) {
            return;
        }

        [sectionItems[index], sectionItems[targetIndex]] = [
            sectionItems[targetIndex],
            sectionItems[index],
        ];

        const itemOrder = sidebarForm.data.sidebar_section_order.flatMap(
            (orderedSectionId) => {
                const orderedSection = sidebarNavigation.find(
                    (item) => item.id === orderedSectionId,
                );

                return orderedSection
                    ? orderedSectionId === sectionId
                        ? sectionItems.map((item) => item.id)
                        : orderedItemsForSection(orderedSection).map(
                              (item) => item.id,
                          )
                    : [];
            },
        );

        sidebarForm.setData('sidebar_item_order', itemOrder);
    };

    const handleSaveSidebarCustomization = (e: React.FormEvent) => {
        e.preventDefault();
        sidebarForm.post(updateSystemSettings.url(), {
            preserveScroll: true,
        });
    };

    const handleMoveNavbarItem = (index: number, direction: -1 | 1) => {
        const targetIndex = index + direction;

        if (
            targetIndex < 0 ||
            targetIndex >= navbarForm.data.navbar_item_order.length
        ) {
            return;
        }

        const itemOrder = [...navbarForm.data.navbar_item_order];
        [itemOrder[index], itemOrder[targetIndex]] = [
            itemOrder[targetIndex],
            itemOrder[index],
        ];
        navbarForm.setData('navbar_item_order', itemOrder);
    };

    const handleSaveNavbarCustomization = (e: React.FormEvent) => {
        e.preventDefault();
        navbarForm.post(updateSystemSettings.url(), {
            preserveScroll: true,
        });
    };

    const handleSaveAuthLayout = (e: React.FormEvent) => {
        e.preventDefault();
        authForm.post(updateSystemSettings.url(), {
            preserveScroll: true,
        });
    };

    const themeColors: {
        id: ThemeColor;
        name: string;
        bg: string;
        border: string;
    }[] = [
        {
            id: 'neutral',
            name: 'Neutral',
            bg: 'bg-zinc-900',
            border: 'border-zinc-500',
        },
        {
            id: 'blue',
            name: 'Ocean Blue',
            bg: 'bg-blue-600',
            border: 'border-blue-500',
        },
        {
            id: 'emerald',
            name: 'Emerald',
            bg: 'bg-emerald-600',
            border: 'border-emerald-500',
        },
        {
            id: 'violet',
            name: 'Violet',
            bg: 'bg-violet-600',
            border: 'border-violet-500',
        },
        {
            id: 'rose',
            name: 'Rose',
            bg: 'bg-rose-600',
            border: 'border-rose-500',
        },
        {
            id: 'amber',
            name: 'Amber',
            bg: 'bg-amber-600',
            border: 'border-amber-500',
        },
    ];

    return (
        <AppLayout
            title="System Settings"
            subtitle="Manage access controls, appearance, localization, and module navigation."
            breadcrumbs={[
                { label: 'Admin', href: '/admin/dashboard' },
                { label: 'System Settings' },
            ]}
        >
            <Head title="System Settings" />

            <div className="space-y-6">
                {/* Tabs Navigation Header */}
                <div className="border-b border-border">
                    <nav
                        className="-mb-px flex min-w-max gap-6"
                        aria-label="Tabs"
                    >
                        <button
                            type="button"
                            onClick={() => setActiveTab('ips')}
                            className={`flex items-center gap-2 border-b-2 px-1 py-3 text-sm font-medium transition-colors ${
                                activeTab === 'ips'
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground'
                            }`}
                        >
                            <ShieldCheck className="h-4 w-4" />
                            <span>IP Whitelist</span>
                            <span
                                className={`ml-1.5 rounded-full px-2 py-0.5 text-xs font-semibold ${
                                    settings.ip_whitelist_enabled
                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400'
                                        : 'bg-muted text-muted-foreground'
                                }`}
                            >
                                {whitelistedIps.total}
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setActiveTab('theme')}
                            className={`flex items-center gap-2 border-b-2 px-1 py-3 text-sm font-medium transition-colors ${
                                activeTab === 'theme'
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground'
                            }`}
                        >
                            <Palette className="h-4 w-4" />
                            <span>System Theme</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setActiveTab('language')}
                            className={`flex items-center gap-2 border-b-2 px-1 py-3 text-sm font-medium transition-colors ${
                                activeTab === 'language'
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground'
                            }`}
                        >
                            <Languages className="h-4 w-4" />
                            <span>Language & Region</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setActiveTab('sidebar')}
                            className={`flex items-center gap-2 border-b-2 px-1 py-3 text-sm font-medium transition-colors ${
                                activeTab === 'sidebar'
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground'
                            }`}
                        >
                            <Boxes className="h-4 w-4" />
                            <span>Module Sidebar</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setActiveTab('navbar')}
                            className={`flex items-center gap-2 border-b-2 px-1 py-3 text-sm font-medium transition-colors ${
                                activeTab === 'navbar'
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground'
                            }`}
                        >
                            <PanelTop className="h-4 w-4" />
                            <span>Navigation Bar</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setActiveTab('authentication')}
                            className={`flex items-center gap-2 border-b-2 px-1 py-3 text-sm font-medium transition-colors ${
                                activeTab === 'authentication'
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground'
                            }`}
                        >
                            <KeyRound className="h-4 w-4" />
                            <span>Authentication</span>
                        </button>
                    </nav>
                </div>

                {activeTab === 'authentication' && (
                    <div className="max-w-5xl space-y-6">
                        <form
                            onSubmit={handleSaveAuthLayout}
                            className="space-y-6"
                        >
                            <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                                <div>
                                    <h3 className="text-base font-semibold text-foreground">
                                        Authentication page layout
                                    </h3>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        Choose a shared layout for login,
                                        registration, and account recovery
                                        pages.
                                    </p>
                                </div>

                                <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                    {[
                                        {
                                            id: 'centered',
                                            label: 'Centered',
                                            description:
                                                'A focused card with the brand above the form.',
                                        },
                                        {
                                            id: 'split',
                                            label: 'Split screen',
                                            description:
                                                'A spacious welcome panel beside the form.',
                                        },
                                        {
                                            id: 'minimal',
                                            label: 'Minimal',
                                            description:
                                                'A quiet, borderless form with subtle decoration.',
                                        },
                                        {
                                            id: 'split-editorial',
                                            label: 'Editorial split',
                                            description:
                                                'A framed navy brand story beside a bright, spacious sign-in panel.',
                                        },
                                        {
                                            id: 'split-midnight',
                                            label: 'Midnight split',
                                            description:
                                                'A deep-indigo story panel with a focused dark sign-in card.',
                                        },
                                    ].map((layout) => (
                                        <button
                                            key={layout.id}
                                            type="button"
                                            aria-pressed={
                                                authForm.data.auth_layout ===
                                                layout.id
                                            }
                                            onClick={() =>
                                                authForm.setData(
                                                    'auth_layout',
                                                    layout.id as typeof authForm.data.auth_layout,
                                                )
                                            }
                                            className={`rounded-xl border p-4 text-left transition-colors ${
                                                authForm.data.auth_layout ===
                                                layout.id
                                                    ? 'border-primary bg-primary/5 ring-1 ring-primary'
                                                    : 'border-border hover:border-primary/50'
                                            }`}
                                        >
                                            <div className="mb-4 flex h-28 items-center justify-center rounded-lg bg-muted p-3">
                                                <div
                                                    className={`flex h-full w-full items-center justify-center gap-2 rounded-md border p-2 ${layout.id === 'split-midnight' ? 'border-[#393a49] bg-[#090a17]' : 'border-border bg-background'}`}
                                                >
                                                    {[
                                                        'split',
                                                        'split-editorial',
                                                        'split-midnight',
                                                    ].includes(layout.id) && (
                                                        <div
                                                            className={`h-full w-[42%] rounded-sm ${layout.id === 'split-midnight' ? 'bg-[#101b48]' : layout.id === 'split-editorial' ? 'bg-[#06183d]' : 'bg-primary/15'}`}
                                                        />
                                                    )}
                                                    <div
                                                        className={`w-[58%] space-y-2 rounded-sm p-2 ${layout.id === 'split-midnight' ? 'bg-[#191919]' : ''}`}
                                                    >
                                                        <div
                                                            className={`mx-auto h-2 w-1/2 rounded ${layout.id === 'split-midnight' ? 'bg-[#c3bfff]' : 'bg-primary/30'}`}
                                                        />
                                                        <div
                                                            className={`h-2 w-full rounded ${layout.id === 'split-midnight' ? 'bg-white/15' : 'bg-muted-foreground/15'}`}
                                                        />
                                                        <div
                                                            className={`h-2 w-full rounded ${layout.id === 'split-midnight' ? 'bg-white/15' : 'bg-muted-foreground/15'}`}
                                                        />
                                                        <div
                                                            className={`h-3 w-full rounded ${layout.id === 'split-midnight' ? 'bg-[#c3bfff]' : 'bg-primary'}`}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                            <span className="font-medium text-foreground">
                                                {layout.label}
                                            </span>
                                            <p className="mt-1 text-sm text-muted-foreground">
                                                {layout.description}
                                            </p>
                                        </button>
                                    ))}
                                </div>

                                {authForm.errors.auth_layout && (
                                    <p className="mt-3 text-sm text-destructive">
                                        {authForm.errors.auth_layout}
                                    </p>
                                )}
                            </div>

                            <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                    <div>
                                        <h3 className="text-base font-semibold text-foreground">
                                            Google sign-in
                                        </h3>
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            Allow existing active users with a
                                            verified Google email to sign in.
                                        </p>
                                    </div>
                                    <label className="inline-flex shrink-0 items-center gap-3 text-sm font-medium text-foreground">
                                        <input
                                            type="checkbox"
                                            checked={
                                                authForm.data
                                                    .google_login_enabled
                                            }
                                            onChange={(event) =>
                                                authForm.setData(
                                                    'google_login_enabled',
                                                    event.target.checked,
                                                )
                                            }
                                            className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                                        />
                                        Enable Google sign-in
                                    </label>
                                </div>
                                <p className="mt-3 text-sm text-muted-foreground">
                                    {googleLoginConfigured
                                        ? 'Google OAuth credentials are configured.'
                                        : 'Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to the server environment before enabling sign-in.'}
                                </p>
                                {authForm.errors.google_login_enabled && (
                                    <p className="mt-2 text-sm text-destructive">
                                        {authForm.errors.google_login_enabled}
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={authForm.processing}
                                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-xs hover:bg-primary/90 disabled:opacity-50"
                                >
                                    <KeyRound className="h-4 w-4" />
                                    {authForm.processing
                                        ? 'Saving...'
                                        : 'Save Authentication Settings'}
                                </button>
                            </div>
                        </form>

                        <div className="rounded-xl border border-amber-300/70 bg-amber-50/70 p-5 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100">
                            <h3 className="font-semibold">
                                Two-factor page designs
                            </h3>
                            <p className="mt-1 text-amber-900/80 dark:text-amber-100/80">
                                The verification and recovery-code screens are
                                visual previews only. Two-factor authentication
                                is not enabled by this starter kit.
                            </p>
                            <div className="mt-4 flex flex-wrap gap-3">
                                <Link
                                    href={challengePreview.url()}
                                    className="rounded-lg border border-amber-900/20 px-3 py-2 font-medium hover:bg-amber-100 dark:border-amber-100/20 dark:hover:bg-amber-900/40"
                                >
                                    Preview verification page
                                </Link>
                                <Link
                                    href={recoveryPreview.url()}
                                    className="rounded-lg border border-amber-900/20 px-3 py-2 font-medium hover:bg-amber-100 dark:border-amber-100/20 dark:hover:bg-amber-900/40"
                                >
                                    Preview recovery page
                                </Link>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 1: IP WHITELIST */}
                {activeTab === 'ips' && (
                    <div className="space-y-6">
                        {/* Global Security Controls & Quick Whitelist Card */}
                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                            {/* Enforcement Status Banner */}
                            <div className="rounded-xl border border-border bg-card p-5 shadow-xs lg:col-span-2">
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex items-start gap-3.5">
                                        <div
                                            className={`mt-0.5 rounded-lg p-2.5 ${
                                                settings.ip_whitelist_enabled
                                                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
                                                    : 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400'
                                            }`}
                                        >
                                            {settings.ip_whitelist_enabled ? (
                                                <Lock className="h-5 w-5" />
                                            ) : (
                                                <Unlock className="h-5 w-5" />
                                            )}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <h3 className="text-base font-semibold text-foreground">
                                                    IP Whitelist Enforcement
                                                </h3>
                                                <span
                                                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                                                        settings.ip_whitelist_enabled
                                                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                                                            : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                                                    }`}
                                                >
                                                    {settings.ip_whitelist_enabled
                                                        ? 'Active & Enforced'
                                                        : 'Disabled (Open)'}
                                                </span>
                                            </div>
                                            <p className="mt-1 text-sm text-muted-foreground">
                                                {settings.ip_whitelist_enabled
                                                    ? 'Only requests originating from active whitelisted IP addresses and local loopback will be allowed to access system endpoints.'
                                                    : 'IP restriction is currently off. Any incoming client can access allowed public routes.'}
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleToggleGlobalWhitelist}
                                        className={`inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition-colors focus:outline-hidden ${
                                            settings.ip_whitelist_enabled
                                                ? 'bg-destructive/10 text-destructive hover:bg-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30'
                                                : 'bg-primary text-primary-foreground hover:bg-primary/90'
                                        }`}
                                    >
                                        {settings.ip_whitelist_enabled
                                            ? 'Disable Restriction'
                                            : 'Enable Restriction'}
                                    </button>
                                </div>
                            </div>

                            {/* Current Client IP Detected Card */}
                            <div className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-xs">
                                <div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                            Your Connected IP
                                        </span>
                                        <span className="flex h-2 w-2 rounded-full bg-emerald-500 ring-4 ring-emerald-500/20" />
                                    </div>
                                    <div className="mt-2 flex items-center gap-2">
                                        <code className="rounded-md bg-muted px-2.5 py-1 font-mono text-sm font-semibold text-foreground">
                                            {currentIp}
                                        </code>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleCopyIp(currentIp)
                                            }
                                            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                                            title="Copy IP Address"
                                        >
                                            {copiedIp === currentIp ? (
                                                <Check className="h-4 w-4 text-emerald-600" />
                                            ) : (
                                                <Copy className="h-4 w-4" />
                                            )}
                                        </button>
                                    </div>
                                    <p className="mt-1.5 text-xs text-muted-foreground">
                                        Add your current IP to prevent lockout
                                        before enabling enforcement.
                                    </p>
                                </div>

                                <div className="mt-4">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleOpenAddIp(
                                                currentIp,
                                                'My Current Session IP',
                                            )
                                        }
                                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
                                    >
                                        <Plus className="h-3.5 w-3.5" />
                                        Whitelist My Current IP
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Whitelisted IPs Listing Header & Search */}
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <form
                                onSubmit={handleSearchSubmit}
                                className="flex max-w-md flex-1 items-center gap-2"
                            >
                                <div className="relative flex-1">
                                    <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <input
                                        type="text"
                                        placeholder="Search by IP, CIDR, or label..."
                                        value={search}
                                        onChange={(e) =>
                                            setSearch(e.target.value)
                                        }
                                        className="w-full rounded-lg border border-input bg-background py-2 pr-4 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:ring-1 focus:ring-ring focus:outline-hidden"
                                    />
                                </div>
                                <select
                                    value={selectedStatus}
                                    onChange={(e) => {
                                        setSelectedStatus(e.target.value);
                                        handleFilterChange({
                                            status: e.target.value,
                                        });
                                    }}
                                    className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:ring-1 focus:ring-ring focus:outline-hidden"
                                >
                                    <option value="all">All Statuses</option>
                                    <option value="active">Active Only</option>
                                    <option value="inactive">
                                        Inactive Only
                                    </option>
                                </select>
                                <button
                                    type="submit"
                                    className="rounded-lg bg-secondary px-3.5 py-2 text-sm font-medium text-secondary-foreground hover:bg-secondary/80"
                                >
                                    Filter
                                </button>
                            </form>

                            <button
                                type="button"
                                onClick={() => handleOpenAddIp()}
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-xs hover:bg-primary/90"
                            >
                                <Plus className="h-4 w-4" />
                                Add IP Address
                            </button>
                        </div>

                        {/* Whitelisted IPs Table */}
                        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="border-b border-border bg-muted/40 text-xs font-semibold text-muted-foreground uppercase">
                                        <tr>
                                            <th className="px-5 py-3.5">
                                                IP Address / CIDR
                                            </th>
                                            <th className="px-5 py-3.5">
                                                Label & Details
                                            </th>
                                            <th className="px-5 py-3.5">
                                                Status
                                            </th>
                                            <th className="px-5 py-3.5">
                                                Last Accessed
                                            </th>
                                            <th className="px-5 py-3.5">
                                                Created Date
                                            </th>
                                            <th className="px-5 py-3.5 text-right">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {whitelistedIps.data.length === 0 ? (
                                            <tr>
                                                <td
                                                    colSpan={6}
                                                    className="px-5 py-12 text-center"
                                                >
                                                    <div className="mx-auto flex max-w-sm flex-col items-center">
                                                        <div className="rounded-full bg-muted p-3 text-muted-foreground">
                                                            <ShieldCheck className="h-6 w-6" />
                                                        </div>
                                                        <h4 className="mt-3 text-sm font-semibold text-foreground">
                                                            No Whitelisted IPs
                                                            Found
                                                        </h4>
                                                        <p className="mt-1 text-xs text-muted-foreground">
                                                            {search ||
                                                            selectedStatus
                                                                ? 'No IP addresses match your current filter query.'
                                                                : 'Get started by whitelisting trusted IP addresses or CIDR blocks for your organization.'}
                                                        </p>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleOpenAddIp()
                                                            }
                                                            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
                                                        >
                                                            <Plus className="h-3.5 w-3.5" />
                                                            Add New IP
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : (
                                            whitelistedIps.data.map((ip) => (
                                                <tr
                                                    key={ip.id}
                                                    className="transition-colors hover:bg-muted/30"
                                                >
                                                    <td className="px-5 py-3.5 font-medium">
                                                        <div className="flex items-center gap-2">
                                                            <code className="rounded-md bg-muted px-2 py-0.5 font-mono text-xs font-semibold text-foreground">
                                                                {ip.ip_address}
                                                            </code>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleCopyIp(
                                                                        ip.ip_address,
                                                                    )
                                                                }
                                                                className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                                                                title="Copy IP"
                                                            >
                                                                {copiedIp ===
                                                                ip.ip_address ? (
                                                                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                                                                ) : (
                                                                    <Copy className="h-3.5 w-3.5" />
                                                                )}
                                                            </button>
                                                        </div>
                                                    </td>
                                                    <td className="px-5 py-3.5">
                                                        <div>
                                                            <div className="font-semibold text-foreground">
                                                                {ip.label}
                                                            </div>
                                                            {ip.description && (
                                                                <div className="line-clamp-1 text-xs text-muted-foreground">
                                                                    {
                                                                        ip.description
                                                                    }
                                                                </div>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-5 py-3.5">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleToggleIpStatus(
                                                                    ip,
                                                                )
                                                            }
                                                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                                                                ip.is_active
                                                                    ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                                    : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400'
                                                            }`}
                                                            title={`Click to ${ip.is_active ? 'deactivate' : 'activate'}`}
                                                        >
                                                            {ip.is_active ? (
                                                                <>
                                                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                                                    Active
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
                                                                    Inactive
                                                                </>
                                                            )}
                                                        </button>
                                                    </td>
                                                    <td className="px-5 py-3.5 text-xs text-muted-foreground">
                                                        {ip.last_accessed_at ? (
                                                            <span
                                                                title={new Date(
                                                                    ip.last_accessed_at,
                                                                ).toLocaleString()}
                                                            >
                                                                {new Date(
                                                                    ip.last_accessed_at,
                                                                ).toLocaleDateString()}
                                                            </span>
                                                        ) : (
                                                            <span className="text-muted-foreground/60 italic">
                                                                Never
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-5 py-3.5 text-xs text-muted-foreground">
                                                        {new Date(
                                                            ip.created_at,
                                                        ).toLocaleDateString()}
                                                    </td>
                                                    <td className="px-5 py-3.5 text-right">
                                                        <div className="flex items-center justify-end gap-1">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleOpenEditIp(
                                                                        ip,
                                                                    )
                                                                }
                                                                className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                                                                title="Edit IP Details"
                                                            >
                                                                <Edit3 className="h-4 w-4" />
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleDeleteIp(
                                                                        ip,
                                                                    )
                                                                }
                                                                className="rounded-lg p-1.5 text-destructive/70 hover:bg-destructive/10 hover:text-destructive"
                                                                title="Delete IP"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 2: SYSTEM THEME */}
                {activeTab === 'theme' && (
                    <div className="max-w-4xl space-y-6">
                        <form onSubmit={handleSaveTheme} className="space-y-8">
                            {/* Theme Mode Selection */}
                            <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                                <h3 className="text-base font-semibold text-foreground">
                                    Interface Appearance Mode
                                </h3>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Select the default appearance theme applied
                                    to users and system portals.
                                </p>

                                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                                    {/* Light Mode */}
                                    <label
                                        className={`relative flex cursor-pointer flex-col rounded-xl border p-4 shadow-xs transition-all ${
                                            themeForm.data.theme === 'light'
                                                ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                                                : 'border-border bg-background hover:bg-muted/40'
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="theme"
                                            value="light"
                                            checked={
                                                themeForm.data.theme === 'light'
                                            }
                                            onChange={() =>
                                                handleSelectTheme('light')
                                            }
                                            className="sr-only"
                                        />
                                        <div className="flex items-center justify-between">
                                            <div className="rounded-lg bg-amber-100 p-2 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                                                <Sun className="h-5 w-5" />
                                            </div>
                                            {themeForm.data.theme ===
                                                'light' && (
                                                <CheckCircle className="h-5 w-5 text-primary" />
                                            )}
                                        </div>
                                        <div className="mt-4">
                                            <div className="font-semibold text-foreground">
                                                Light Mode
                                            </div>
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                Crisp, high-contrast light
                                                backgrounds optimal for daytime
                                                environments.
                                            </p>
                                        </div>
                                        <div className="mt-4 h-12 rounded-lg border border-zinc-200 bg-white p-2">
                                            <div className="flex items-center gap-1.5">
                                                <div className="h-2 w-2 rounded-full bg-zinc-300" />
                                                <div className="h-2 w-12 rounded bg-zinc-200" />
                                            </div>
                                            <div className="mt-2 h-2 w-20 rounded bg-zinc-100" />
                                        </div>
                                    </label>

                                    {/* Dark Mode */}
                                    <label
                                        className={`relative flex cursor-pointer flex-col rounded-xl border p-4 shadow-xs transition-all ${
                                            themeForm.data.theme === 'dark'
                                                ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                                                : 'border-border bg-background hover:bg-muted/40'
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="theme"
                                            value="dark"
                                            checked={
                                                themeForm.data.theme === 'dark'
                                            }
                                            onChange={() =>
                                                handleSelectTheme('dark')
                                            }
                                            className="sr-only"
                                        />
                                        <div className="flex items-center justify-between">
                                            <div className="rounded-lg bg-indigo-100 p-2 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                                                <Moon className="h-5 w-5" />
                                            </div>
                                            {themeForm.data.theme ===
                                                'dark' && (
                                                <CheckCircle className="h-5 w-5 text-primary" />
                                            )}
                                        </div>
                                        <div className="mt-4">
                                            <div className="font-semibold text-foreground">
                                                Dark Mode
                                            </div>
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                Deep dark aesthetic engineered
                                                to reduce glare and optical
                                                fatigue.
                                            </p>
                                        </div>
                                        <div className="mt-4 h-12 rounded-lg border border-zinc-800 bg-zinc-950 p-2">
                                            <div className="flex items-center gap-1.5">
                                                <div className="h-2 w-2 rounded-full bg-zinc-700" />
                                                <div className="h-2 w-12 rounded bg-zinc-800" />
                                            </div>
                                            <div className="mt-2 h-2 w-20 rounded bg-zinc-900" />
                                        </div>
                                    </label>

                                    {/* System Mode */}
                                    <label
                                        className={`relative flex cursor-pointer flex-col rounded-xl border p-4 shadow-xs transition-all ${
                                            themeForm.data.theme === 'system'
                                                ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                                                : 'border-border bg-background hover:bg-muted/40'
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="theme"
                                            value="system"
                                            checked={
                                                themeForm.data.theme ===
                                                'system'
                                            }
                                            onChange={() =>
                                                handleSelectTheme('system')
                                            }
                                            className="sr-only"
                                        />
                                        <div className="flex items-center justify-between">
                                            <div className="rounded-lg bg-sky-100 p-2 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400">
                                                <Laptop className="h-5 w-5" />
                                            </div>
                                            {themeForm.data.theme ===
                                                'system' && (
                                                <CheckCircle className="h-5 w-5 text-primary" />
                                            )}
                                        </div>
                                        <div className="mt-4">
                                            <div className="font-semibold text-foreground">
                                                System Dynamic
                                            </div>
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                Synchronizes automatically with
                                                each user's operating system
                                                preferences.
                                            </p>
                                        </div>
                                        <div className="mt-4 flex h-12 overflow-hidden rounded-lg border border-border">
                                            <div className="w-1/2 bg-white p-2">
                                                <div className="h-2 w-8 rounded bg-zinc-200" />
                                            </div>
                                            <div className="w-1/2 bg-zinc-950 p-2">
                                                <div className="h-2 w-8 rounded bg-zinc-800" />
                                            </div>
                                        </div>
                                    </label>
                                </div>
                            </div>

                            {/* Theme Design Presets and Customizer */}
                            <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                                <h3 className="text-base font-semibold text-foreground">
                                    Workspace Theme Design
                                </h3>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Choose a coordinated design for the page,
                                    sidebar, and navbar. Each preset includes a
                                    light and dark palette. Unified designs take
                                    precedence over the separate sidebar and
                                    navbar color presets.
                                </p>

                                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                                    {Object.entries(themeDesignPresets).map(
                                        ([design, preset]) => (
                                            <button
                                                type="button"
                                                key={design}
                                                onClick={() =>
                                                    handleSelectThemeDesign(
                                                        design as ThemeDesign,
                                                    )
                                                }
                                                aria-pressed={
                                                    themeForm.data
                                                        .theme_design === design
                                                }
                                                className={`rounded-xl border p-4 text-left transition-colors ${
                                                    themeForm.data
                                                        .theme_design === design
                                                        ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                                                        : 'border-border bg-background hover:bg-muted/40'
                                                }`}
                                            >
                                                <div className="flex items-center justify-between gap-3">
                                                    <span className="font-semibold text-foreground">
                                                        {preset.label}
                                                    </span>
                                                    {themeForm.data
                                                        .theme_design ===
                                                        design && (
                                                        <CheckCircle className="h-4 w-4 shrink-0 text-primary" />
                                                    )}
                                                </div>
                                                <p className="mt-1 min-h-10 text-xs text-muted-foreground">
                                                    {preset.description}
                                                </p>
                                                <div
                                                    className="mt-3 flex h-12 overflow-hidden rounded-lg border"
                                                    style={{
                                                        borderColor:
                                                            preset.light.border,
                                                    }}
                                                >
                                                    {(
                                                        [
                                                            'light',
                                                            'dark',
                                                        ] as const
                                                    ).map((mode) => {
                                                        const palette =
                                                            preset[mode];

                                                        return (
                                                            <div
                                                                key={mode}
                                                                className="flex w-1/2"
                                                            >
                                                                <div
                                                                    className="w-1/4"
                                                                    style={{
                                                                        backgroundColor:
                                                                            palette.sidebar,
                                                                    }}
                                                                />
                                                                <div
                                                                    className="flex min-w-0 flex-1 flex-col gap-1 p-1"
                                                                    style={{
                                                                        backgroundColor:
                                                                            palette.background,
                                                                    }}
                                                                >
                                                                    <div
                                                                        className="h-2 rounded-sm"
                                                                        style={{
                                                                            backgroundColor:
                                                                                palette.navbar,
                                                                        }}
                                                                    />
                                                                    <div
                                                                        className="min-h-0 flex-1 rounded-sm border"
                                                                        style={{
                                                                            backgroundColor:
                                                                                palette.surface,
                                                                            borderColor:
                                                                                palette.border,
                                                                        }}
                                                                    />
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                                <div className="mt-1.5 flex justify-between text-[10px] text-muted-foreground">
                                                    <span>Light</span>
                                                    <span>Dark</span>
                                                </div>
                                            </button>
                                        ),
                                    )}

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleSelectThemeDesign('custom')
                                        }
                                        aria-pressed={
                                            themeForm.data.theme_design ===
                                            'custom'
                                        }
                                        className={`rounded-xl border p-4 text-left transition-colors ${
                                            themeForm.data.theme_design ===
                                            'custom'
                                                ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                                                : 'border-border bg-background hover:bg-muted/40'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <span className="font-semibold text-foreground">
                                                Custom palette
                                            </span>
                                            {themeForm.data.theme_design ===
                                                'custom' && (
                                                <CheckCircle className="h-4 w-4 shrink-0 text-primary" />
                                            )}
                                        </div>
                                        <p className="mt-1 min-h-10 text-xs text-muted-foreground">
                                            Tune each surface and navigation
                                            color for both appearance modes.
                                        </p>
                                        <div className="mt-3 flex h-12 overflow-hidden rounded-lg border border-border">
                                            <div
                                                className="w-1/2"
                                                style={{
                                                    backgroundColor:
                                                        themeForm.data
                                                            .theme_customization
                                                            .light.background,
                                                }}
                                            />
                                            <div
                                                className="w-1/2"
                                                style={{
                                                    backgroundColor:
                                                        themeForm.data
                                                            .theme_customization
                                                            .dark.background,
                                                }}
                                            />
                                        </div>
                                        <div className="mt-1.5 flex justify-between text-[10px] text-muted-foreground">
                                            <span>Light</span>
                                            <span>Dark</span>
                                        </div>
                                    </button>
                                </div>

                                <div className="mt-6 border-t border-border pt-6">
                                    <h4 className="text-sm font-semibold text-foreground">
                                        Surface skin
                                    </h4>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Choose how strongly navigation and
                                        content boundaries are outlined.
                                    </p>
                                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        {themeSkinChoices.map((skin) => (
                                            <button
                                                type="button"
                                                key={skin.id}
                                                onClick={() =>
                                                    handleSelectThemeSkin(
                                                        skin.id,
                                                    )
                                                }
                                                aria-pressed={
                                                    themeForm.data
                                                        .theme_skin === skin.id
                                                }
                                                className={`rounded-xl border p-4 text-left transition-colors ${
                                                    themeForm.data
                                                        .theme_skin === skin.id
                                                        ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                                                        : 'border-border bg-background hover:bg-muted/40'
                                                }`}
                                            >
                                                <div className="flex items-center justify-between gap-3">
                                                    <span className="font-semibold text-foreground">
                                                        {skin.label}
                                                    </span>
                                                    {themeForm.data
                                                        .theme_skin ===
                                                        skin.id && (
                                                        <CheckCircle className="h-4 w-4 shrink-0 text-primary" />
                                                    )}
                                                </div>
                                                <p className="mt-1 text-xs text-muted-foreground">
                                                    {skin.description}
                                                </p>
                                                <div className="mt-3 grid h-14 grid-cols-[25%_1fr] overflow-hidden rounded-lg border border-border">
                                                    <div className="border-r border-sidebar-border bg-sidebar" />
                                                    <div className="flex flex-col gap-1 bg-background p-1">
                                                        <div className="h-2 rounded-sm bg-navbar" />
                                                        <div
                                                            className={`min-h-0 flex-1 rounded-sm bg-card ${skin.id === 'bordered' ? 'border border-border' : ''}`}
                                                        />
                                                    </div>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {themeForm.data.theme_design === 'custom' && (
                                    <div className="mt-6 border-t border-border pt-6">
                                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                            <div>
                                                <h4 className="text-sm font-semibold text-foreground">
                                                    Custom color palette
                                                </h4>
                                                <p className="mt-1 text-xs text-muted-foreground">
                                                    Customize the light and dark
                                                    variants independently.
                                                </p>
                                            </div>
                                            <div
                                                className="inline-flex rounded-lg border border-border bg-background p-1"
                                                aria-label="Palette appearance variant"
                                            >
                                                {(
                                                    ['light', 'dark'] as const
                                                ).map((mode) => (
                                                    <button
                                                        type="button"
                                                        key={mode}
                                                        onClick={() =>
                                                            setEditingPaletteMode(
                                                                mode,
                                                            )
                                                        }
                                                        aria-pressed={
                                                            editingPaletteMode ===
                                                            mode
                                                        }
                                                        className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                                                            editingPaletteMode ===
                                                            mode
                                                                ? 'bg-primary text-primary-foreground'
                                                                : 'text-muted-foreground hover:text-foreground'
                                                        }`}
                                                    >
                                                        {mode}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                            {themePaletteFields.map((field) => (
                                                <label
                                                    key={field.key}
                                                    className="flex items-center gap-3 rounded-lg border border-border bg-background p-3"
                                                >
                                                    <input
                                                        type="color"
                                                        value={
                                                            themeForm.data
                                                                .theme_customization[
                                                                editingPaletteMode
                                                            ][field.key]
                                                        }
                                                        onChange={(event) =>
                                                            handleUpdateThemePalette(
                                                                field.key,
                                                                event.target
                                                                    .value,
                                                            )
                                                        }
                                                        aria-label={`${field.label} (${editingPaletteMode} mode)`}
                                                        className="h-9 w-10 cursor-pointer rounded border-0 bg-transparent p-0"
                                                    />
                                                    <span className="min-w-0 flex-1">
                                                        <span className="block text-xs font-medium text-foreground">
                                                            {field.label}
                                                        </span>
                                                        <span className="block text-[11px] text-muted-foreground uppercase">
                                                            {
                                                                themeForm.data
                                                                    .theme_customization[
                                                                    editingPaletteMode
                                                                ][field.key]
                                                            }
                                                        </span>
                                                    </span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Theme Accent Color */}
                            <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                                <h3 className="text-base font-semibold text-foreground">
                                    Brand & Accent Color
                                </h3>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Select the primary accent color applied
                                    across buttons, focus rings, and active
                                    states.
                                </p>

                                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-6">
                                    {themeColors.map((color) => (
                                        <button
                                            type="button"
                                            key={color.id}
                                            onClick={() =>
                                                handleSelectThemeColor(color.id)
                                            }
                                            className={`flex flex-col items-center gap-2 rounded-xl border p-3 text-center transition-all ${
                                                themeForm.data.theme_color ===
                                                color.id
                                                    ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                                                    : 'border-border bg-background hover:bg-muted/40'
                                            }`}
                                        >
                                            <div
                                                className={`h-6 w-6 rounded-full ${color.bg} shadow-xs ring-2 ring-background`}
                                            />
                                            <span className="text-xs font-medium text-foreground">
                                                {color.name}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Submit Button */}
                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={themeForm.processing}
                                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-xs hover:bg-primary/90 disabled:opacity-50"
                                >
                                    <Sparkles className="h-4 w-4" />
                                    {themeForm.processing
                                        ? 'Saving...'
                                        : 'Save Theme Preferences'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* TAB 3: LANGUAGE & LOCALIZATION */}
                {activeTab === 'language' && (
                    <div className="max-w-4xl space-y-6">
                        <form
                            onSubmit={handleSaveLanguage}
                            className="space-y-8"
                        >
                            {/* Language Configuration */}
                            <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-primary/10 p-2 text-primary">
                                        <Globe className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h3 className="text-base font-semibold text-foreground">
                                            Language Settings
                                        </h3>
                                        <p className="text-sm text-muted-foreground">
                                            Choose default application languages
                                            and text direction for localized
                                            content.
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                                    {/* Primary Language */}
                                    <div>
                                        <label className="block text-sm font-medium text-foreground">
                                            Default System Language
                                        </label>
                                        <select
                                            value={languageForm.data.language}
                                            onChange={(e) =>
                                                languageForm.setData(
                                                    'language',
                                                    e.target.value,
                                                )
                                            }
                                            className="mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:ring-1 focus:ring-ring focus:outline-hidden"
                                        >
                                            {languages.map((lang) => (
                                                <option
                                                    key={lang.code}
                                                    value={lang.code}
                                                >
                                                    {lang.name} ({lang.native})
                                                    — {lang.dir.toUpperCase()}
                                                </option>
                                            ))}
                                        </select>
                                        <p className="mt-1.5 text-xs text-muted-foreground">
                                            Primary default language loaded for
                                            new visitors and email
                                            communication.
                                        </p>
                                    </div>

                                    {/* Fallback Language */}
                                    <div>
                                        <label className="block text-sm font-medium text-foreground">
                                            Fallback Language
                                        </label>
                                        <select
                                            value={
                                                languageForm.data
                                                    .fallback_language
                                            }
                                            onChange={(e) =>
                                                languageForm.setData(
                                                    'fallback_language',
                                                    e.target.value,
                                                )
                                            }
                                            className="mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:ring-1 focus:ring-ring focus:outline-hidden"
                                        >
                                            {languages.map((lang) => (
                                                <option
                                                    key={lang.code}
                                                    value={lang.code}
                                                >
                                                    {lang.name} ({lang.native})
                                                </option>
                                            ))}
                                        </select>
                                        <p className="mt-1.5 text-xs text-muted-foreground">
                                            Used whenever a translated key is
                                            missing in the primary language.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Regional & Timezone Configuration */}
                            <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-primary/10 p-2 text-primary">
                                        <Clock className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h3 className="text-base font-semibold text-foreground">
                                            Date, Time & Regional Formatting
                                        </h3>
                                        <p className="text-sm text-muted-foreground">
                                            Standardize timestamp formats and
                                            server calculation timezones.
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
                                    {/* System Timezone */}
                                    <div>
                                        <label className="block text-sm font-medium text-foreground">
                                            System Timezone
                                        </label>
                                        <select
                                            value={languageForm.data.timezone}
                                            onChange={(e) =>
                                                languageForm.setData(
                                                    'timezone',
                                                    e.target.value,
                                                )
                                            }
                                            className="mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:ring-1 focus:ring-ring focus:outline-hidden"
                                        >
                                            {timezones
                                                .slice(0, 100)
                                                .map((tz) => (
                                                    <option key={tz} value={tz}>
                                                        {tz}
                                                    </option>
                                                ))}
                                        </select>
                                        <p className="mt-1.5 text-xs text-muted-foreground">
                                            Current base timezone for scheduler
                                            tasks and timestamps.
                                        </p>
                                    </div>

                                    {/* Date Format */}
                                    <div>
                                        <label className="block text-sm font-medium text-foreground">
                                            Date Display Format
                                        </label>
                                        <select
                                            value={
                                                languageForm.data.date_format
                                            }
                                            onChange={(e) =>
                                                languageForm.setData(
                                                    'date_format',
                                                    e.target.value,
                                                )
                                            }
                                            className="mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:ring-1 focus:ring-ring focus:outline-hidden"
                                        >
                                            <option value="YYYY-MM-DD">
                                                YYYY-MM-DD (2026-10-29)
                                            </option>
                                            <option value="DD/MM/YYYY">
                                                DD/MM/YYYY (29/10/2026)
                                            </option>
                                            <option value="MM/DD/YYYY">
                                                MM/DD/YYYY (10/29/2026)
                                            </option>
                                            <option value="DD-MM-YYYY">
                                                DD-MM-YYYY (29-10-2026)
                                            </option>
                                        </select>
                                        <p className="mt-1.5 text-xs text-muted-foreground">
                                            Format used for table columns and
                                            activity logs.
                                        </p>
                                    </div>

                                    {/* Time Format */}
                                    <div>
                                        <label className="block text-sm font-medium text-foreground">
                                            Time Format
                                        </label>
                                        <select
                                            value={
                                                languageForm.data.time_format
                                            }
                                            onChange={(e) =>
                                                languageForm.setData(
                                                    'time_format',
                                                    e.target.value as
                                                        | '12h'
                                                        | '24h',
                                                )
                                            }
                                            className="mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:ring-1 focus:ring-ring focus:outline-hidden"
                                        >
                                            <option value="24h">
                                                24-Hour (14:30:00)
                                            </option>
                                            <option value="12h">
                                                12-Hour (02:30:00 PM)
                                            </option>
                                        </select>
                                        <p className="mt-1.5 text-xs text-muted-foreground">
                                            Format for clock representations and
                                            logs.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Submit Button */}
                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={languageForm.processing}
                                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-xs hover:bg-primary/90 disabled:opacity-50"
                                >
                                    <Languages className="h-4 w-4" />
                                    {languageForm.processing
                                        ? 'Saving...'
                                        : 'Save Localization Settings'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {activeTab === 'sidebar' && (
                    <div className="max-w-4xl space-y-6">
                        <form
                            onSubmit={handleSaveSidebarCustomization}
                            className="space-y-6"
                        >
                            <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-primary/10 p-2 text-primary">
                                        <Palette className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h3 className="text-base font-semibold text-foreground">
                                            Sidebar appearance
                                        </h3>
                                        <p className="text-sm text-muted-foreground">
                                            Adjust the sidebar background,
                                            placement, shape, and menu density.
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                                    <label className="space-y-1.5 text-sm font-medium text-foreground">
                                        Sidebar background
                                        <select
                                            value={
                                                sidebarForm.data.sidebar_theme
                                            }
                                            onChange={(event) =>
                                                sidebarForm.setData(
                                                    'sidebar_theme',
                                                    event.target
                                                        .value as typeof sidebarForm.data.sidebar_theme,
                                                )
                                            }
                                            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:ring-1 focus:ring-ring focus:outline-hidden"
                                        >
                                            <option value="default">
                                                Match application theme
                                            </option>
                                            <option value="midnight">
                                                Midnight charcoal
                                            </option>
                                            <option value="slate">
                                                Soft slate
                                            </option>
                                            <option value="ocean">
                                                Deep ocean blue
                                            </option>
                                            <option value="island">
                                                Island-inspired — soft blue
                                            </option>
                                            <option value="aura">
                                                Aura-inspired — violet
                                            </option>
                                        </select>
                                    </label>

                                    <label className="space-y-1.5 text-sm font-medium text-foreground">
                                        Sidebar layout
                                        <select
                                            value={
                                                sidebarForm.data.sidebar_layout
                                            }
                                            onChange={(event) =>
                                                sidebarForm.setData(
                                                    'sidebar_layout',
                                                    event.target
                                                        .value as typeof sidebarForm.data.sidebar_layout,
                                                )
                                            }
                                            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:ring-1 focus:ring-ring focus:outline-hidden"
                                        >
                                            <option value="attached">
                                                Attached to page
                                            </option>
                                            <option value="floating">
                                                Floating panel
                                            </option>
                                            <option value="inset">
                                                Inset content panel
                                            </option>
                                        </select>
                                    </label>

                                    <label className="space-y-1.5 text-sm font-medium text-foreground">
                                        Sidebar side
                                        <select
                                            value={
                                                sidebarForm.data
                                                    .sidebar_position
                                            }
                                            onChange={(event) =>
                                                sidebarForm.setData(
                                                    'sidebar_position',
                                                    event.target
                                                        .value as typeof sidebarForm.data.sidebar_position,
                                                )
                                            }
                                            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:ring-1 focus:ring-ring focus:outline-hidden"
                                        >
                                            <option value="left">Left</option>
                                            <option value="right">Right</option>
                                        </select>
                                    </label>

                                    <label className="space-y-1.5 text-sm font-medium text-foreground">
                                        Menu density
                                        <select
                                            value={
                                                sidebarForm.data
                                                    .sidebar_font_size
                                            }
                                            onChange={(event) =>
                                                sidebarForm.setData(
                                                    'sidebar_font_size',
                                                    event.target
                                                        .value as typeof sidebarForm.data.sidebar_font_size,
                                                )
                                            }
                                            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:ring-1 focus:ring-ring focus:outline-hidden"
                                        >
                                            <option value="compact">
                                                Compact — smaller labels and
                                                tighter spacing
                                            </option>
                                            <option value="comfortable">
                                                Comfortable — larger labels
                                            </option>
                                        </select>
                                    </label>

                                    <label className="space-y-1.5 text-sm font-medium text-foreground">
                                        Sidebar/content boundary
                                        <select
                                            value={
                                                sidebarForm.data
                                                    .sidebar_content_divider
                                                    ? 'visible'
                                                    : 'hidden'
                                            }
                                            onChange={(event) =>
                                                sidebarForm.setData(
                                                    'sidebar_content_divider',
                                                    event.target.value ===
                                                        'visible',
                                                )
                                            }
                                            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:ring-1 focus:ring-ring focus:outline-hidden"
                                        >
                                            <option value="visible">
                                                Show divider
                                            </option>
                                            <option value="hidden">
                                                Hide divider
                                            </option>
                                        </select>
                                        <span className="block text-xs font-normal text-muted-foreground">
                                            Add a subtle line between the
                                            sidebar and page content.
                                        </span>
                                    </label>
                                </div>
                            </div>

                            <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-primary/10 p-2 text-primary">
                                        <Boxes className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h3 className="text-base font-semibold text-foreground">
                                            Section and link placement
                                        </h3>
                                        <p className="text-sm text-muted-foreground">
                                            Move whole sections, then arrange
                                            links within each section. Disabled
                                            modules remain configurable.
                                        </p>
                                    </div>
                                </div>

                                {orderedSidebarSections.length > 0 ? (
                                    <ol className="mt-6 max-h-[42rem] space-y-3 overflow-y-auto pr-1">
                                        {orderedSidebarSections.map(
                                            (section, sectionIndex) => {
                                                const sectionItems =
                                                    orderedItemsForSection(
                                                        section,
                                                    );

                                                return (
                                                    <li
                                                        key={section.id}
                                                        className="rounded-lg border border-border bg-background p-3"
                                                    >
                                                        <div className="flex items-center justify-between gap-4">
                                                            <div className="flex min-w-0 items-center gap-3">
                                                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold text-muted-foreground">
                                                                    {sectionIndex +
                                                                        1}
                                                                </span>
                                                                <div className="min-w-0">
                                                                    <p className="truncate text-sm font-medium text-foreground">
                                                                        {section.heading ??
                                                                            'Dashboard'}
                                                                    </p>
                                                                    <p className="text-xs text-muted-foreground">
                                                                        {
                                                                            section.module
                                                                        }
                                                                    </p>
                                                                </div>
                                                                <span
                                                                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                                                                        section.enabled
                                                                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400'
                                                                            : 'bg-muted text-muted-foreground'
                                                                    }`}
                                                                >
                                                                    {section.enabled
                                                                        ? 'Enabled'
                                                                        : 'Disabled'}
                                                                </span>
                                                            </div>
                                                            <div className="flex shrink-0 items-center gap-1">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleMoveSidebarSection(
                                                                            sectionIndex,
                                                                            -1,
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        sectionIndex ===
                                                                            0 ||
                                                                        sidebarForm.processing
                                                                    }
                                                                    aria-label={`Move ${section.heading ?? 'Dashboard'} section up`}
                                                                    className="rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                                                                >
                                                                    <ArrowUp className="h-4 w-4" />
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleMoveSidebarSection(
                                                                            sectionIndex,
                                                                            1,
                                                                        )
                                                                    }
                                                                    disabled={
                                                                        sectionIndex ===
                                                                            orderedSidebarSections.length -
                                                                                1 ||
                                                                        sidebarForm.processing
                                                                    }
                                                                    aria-label={`Move ${section.heading ?? 'Dashboard'} section down`}
                                                                    className="rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                                                                >
                                                                    <ArrowDown className="h-4 w-4" />
                                                                </button>
                                                            </div>
                                                        </div>

                                                        <ol className="mt-3 space-y-1 border-t border-border pt-3">
                                                            {sectionItems.map(
                                                                (
                                                                    item,
                                                                    itemIndex,
                                                                ) => (
                                                                    <li
                                                                        key={
                                                                            item.id
                                                                        }
                                                                        className="flex items-center justify-between gap-3 rounded-md px-2 py-1.5"
                                                                    >
                                                                        <span className="min-w-0 truncate text-sm text-foreground">
                                                                            {
                                                                                item.title
                                                                            }
                                                                        </span>
                                                                        <span className="flex shrink-0 items-center gap-1">
                                                                            <button
                                                                                type="button"
                                                                                onClick={() =>
                                                                                    handleMoveSidebarItem(
                                                                                        section.id,
                                                                                        itemIndex,
                                                                                        -1,
                                                                                    )
                                                                                }
                                                                                disabled={
                                                                                    itemIndex ===
                                                                                        0 ||
                                                                                    sidebarForm.processing
                                                                                }
                                                                                aria-label={`Move ${item.title} up`}
                                                                                className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                                                                            >
                                                                                <ArrowUp className="h-3.5 w-3.5" />
                                                                            </button>
                                                                            <button
                                                                                type="button"
                                                                                onClick={() =>
                                                                                    handleMoveSidebarItem(
                                                                                        section.id,
                                                                                        itemIndex,
                                                                                        1,
                                                                                    )
                                                                                }
                                                                                disabled={
                                                                                    itemIndex ===
                                                                                        sectionItems.length -
                                                                                            1 ||
                                                                                    sidebarForm.processing
                                                                                }
                                                                                aria-label={`Move ${item.title} down`}
                                                                                className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                                                                            >
                                                                                <ArrowDown className="h-3.5 w-3.5" />
                                                                            </button>
                                                                        </span>
                                                                    </li>
                                                                ),
                                                            )}
                                                        </ol>
                                                    </li>
                                                );
                                            },
                                        )}
                                    </ol>
                                ) : (
                                    <p className="mt-6 rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                                        No sidebar sections are available.
                                    </p>
                                )}

                                {Object.entries(sidebarForm.errors).map(
                                    ([field, message]) => (
                                        <p
                                            key={field}
                                            className="mt-3 text-sm text-destructive"
                                        >
                                            {message}
                                        </p>
                                    ),
                                )}
                            </div>

                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={sidebarForm.processing}
                                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-xs hover:bg-primary/90 disabled:opacity-50"
                                >
                                    <Boxes className="h-4 w-4" />
                                    {sidebarForm.processing
                                        ? 'Saving...'
                                        : 'Save Sidebar Customization'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {activeTab === 'navbar' && (
                    <div className="max-w-4xl space-y-6">
                        <form
                            onSubmit={handleSaveNavbarCustomization}
                            className="space-y-6"
                        >
                            <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-primary/10 p-2 text-primary">
                                        <PanelTop className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h3 className="text-base font-semibold text-foreground">
                                            Navigation bar appearance
                                        </h3>
                                        <p className="text-sm text-muted-foreground">
                                            Choose an IDE-inspired palette,
                                            placement, positioning, shape, and
                                            menu density.
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                                    <label className="space-y-1.5 text-sm font-medium text-foreground">
                                        Navigation bar theme
                                        <select
                                            value={navbarForm.data.navbar_theme}
                                            onChange={(event) =>
                                                navbarForm.setData(
                                                    'navbar_theme',
                                                    event.target
                                                        .value as typeof navbarForm.data.navbar_theme,
                                                )
                                            }
                                            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:ring-1 focus:ring-ring focus:outline-hidden"
                                        >
                                            <option value="default">
                                                Match application theme
                                            </option>
                                            <option value="island">
                                                Island-inspired — soft blue
                                            </option>
                                            <option value="aura">
                                                Aura-inspired — violet
                                            </option>
                                            <option value="midnight">
                                                Midnight charcoal
                                            </option>
                                            <option value="slate">
                                                Soft slate
                                            </option>
                                            <option value="ocean">
                                                Deep ocean blue
                                            </option>
                                        </select>
                                    </label>

                                    <label className="space-y-1.5 text-sm font-medium text-foreground">
                                        Navigation bar layout
                                        <select
                                            value={
                                                navbarForm.data.navbar_layout
                                            }
                                            onChange={(event) =>
                                                navbarForm.setData(
                                                    'navbar_layout',
                                                    event.target
                                                        .value as typeof navbarForm.data.navbar_layout,
                                                )
                                            }
                                            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:ring-1 focus:ring-ring focus:outline-hidden"
                                        >
                                            <option value="attached">
                                                Attached to page
                                            </option>
                                            <option value="floating">
                                                Floating panel
                                            </option>
                                            <option value="inset">
                                                Inset panel
                                            </option>
                                        </select>
                                    </label>

                                    <label className="space-y-1.5 text-sm font-medium text-foreground">
                                        Navigation bar position
                                        <select
                                            value={
                                                navbarForm.data.navbar_position
                                            }
                                            onChange={(event) =>
                                                navbarForm.setData(
                                                    'navbar_position',
                                                    event.target
                                                        .value as typeof navbarForm.data.navbar_position,
                                                )
                                            }
                                            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:ring-1 focus:ring-ring focus:outline-hidden"
                                        >
                                            <option value="top">Top</option>
                                            <option value="bottom">
                                                Bottom
                                            </option>
                                        </select>
                                    </label>

                                    <label className="space-y-1.5 text-sm font-medium text-foreground">
                                        Navigation bar behavior
                                        <select
                                            value={
                                                navbarForm.data.navbar_behavior
                                            }
                                            onChange={(event) =>
                                                navbarForm.setData(
                                                    'navbar_behavior',
                                                    event.target
                                                        .value as typeof navbarForm.data.navbar_behavior,
                                                )
                                            }
                                            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:ring-1 focus:ring-ring focus:outline-hidden"
                                        >
                                            <option value="automatic">
                                                Automatic — current top/bottom
                                                behavior
                                            </option>
                                            <option value="static">
                                                Static — scrolls with the page
                                            </option>
                                            <option value="sticky">
                                                Sticky — stays at the edge while
                                                scrolling
                                            </option>
                                            <option value="fixed">
                                                Fixed — pinned and space
                                                reserved for content
                                            </option>
                                        </select>
                                        <span className="block text-xs font-normal text-muted-foreground">
                                            Fixed positioning reserves room so
                                            the bar does not cover page content;
                                            automatic preserves current
                                            behavior.
                                        </span>
                                    </label>

                                    <label className="space-y-1.5 text-sm font-medium text-foreground">
                                        Menu density
                                        <select
                                            value={
                                                navbarForm.data.navbar_density
                                            }
                                            onChange={(event) =>
                                                navbarForm.setData(
                                                    'navbar_density',
                                                    event.target
                                                        .value as typeof navbarForm.data.navbar_density,
                                                )
                                            }
                                            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:ring-1 focus:ring-ring focus:outline-hidden"
                                        >
                                            <option value="compact">
                                                Compact — smaller labels and
                                                tighter spacing
                                            </option>
                                            <option value="comfortable">
                                                Comfortable — larger labels
                                            </option>
                                        </select>
                                    </label>
                                </div>
                            </div>

                            <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-primary/10 p-2 text-primary">
                                        <Boxes className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h3 className="text-base font-semibold text-foreground">
                                            Navigation link order
                                        </h3>
                                        <p className="text-sm text-muted-foreground">
                                            Reorder the available links. Users
                                            only see entries allowed by their
                                            role and permissions.
                                        </p>
                                    </div>
                                </div>

                                <ol className="mt-6 space-y-2">
                                    {navbarForm.data.navbar_item_order.map(
                                        (itemId, index) => {
                                            const item = navbarItemChoices.find(
                                                (choice) =>
                                                    choice.id === itemId,
                                            );

                                            if (!item) {
                                                return null;
                                            }

                                            return (
                                                <li
                                                    key={item.id}
                                                    className="flex items-center justify-between gap-4 rounded-lg border border-border bg-background px-3 py-2"
                                                >
                                                    <div className="flex min-w-0 items-center gap-3">
                                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold text-muted-foreground">
                                                            {index + 1}
                                                        </span>
                                                        <div className="min-w-0">
                                                            <p className="truncate text-sm font-medium text-foreground">
                                                                {item.title}
                                                            </p>
                                                            <p className="text-xs text-muted-foreground">
                                                                {item.audience}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <span className="flex shrink-0 items-center gap-1">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleMoveNavbarItem(
                                                                    index,
                                                                    -1,
                                                                )
                                                            }
                                                            disabled={
                                                                index === 0 ||
                                                                navbarForm.processing
                                                            }
                                                            aria-label={`Move ${item.title} up`}
                                                            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                                                        >
                                                            <ArrowUp className="h-3.5 w-3.5" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleMoveNavbarItem(
                                                                    index,
                                                                    1,
                                                                )
                                                            }
                                                            disabled={
                                                                index ===
                                                                    navbarForm
                                                                        .data
                                                                        .navbar_item_order
                                                                        .length -
                                                                        1 ||
                                                                navbarForm.processing
                                                            }
                                                            aria-label={`Move ${item.title} down`}
                                                            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                                                        >
                                                            <ArrowDown className="h-3.5 w-3.5" />
                                                        </button>
                                                    </span>
                                                </li>
                                            );
                                        },
                                    )}
                                </ol>

                                {Object.entries(navbarForm.errors).map(
                                    ([field, message]) => (
                                        <p
                                            key={field}
                                            className="mt-3 text-sm text-destructive"
                                        >
                                            {message}
                                        </p>
                                    ),
                                )}
                            </div>

                            <div className="flex justify-end">
                                <button
                                    type="submit"
                                    disabled={navbarForm.processing}
                                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-xs hover:bg-primary/90 disabled:opacity-50"
                                >
                                    <PanelTop className="h-4 w-4" />
                                    {navbarForm.processing
                                        ? 'Saving...'
                                        : 'Save Navigation Bar Settings'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </div>

            {/* ADD / EDIT IP MODAL DIALOG */}
            {isIpModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
                    <div className="relative w-full max-w-lg animate-in rounded-2xl border border-border bg-card p-6 shadow-xl duration-200 zoom-in-95 fade-in">
                        <div className="flex items-center justify-between border-b border-border pb-4">
                            <div className="flex items-center gap-2.5">
                                <div className="rounded-lg bg-primary/10 p-2 text-primary">
                                    <ShieldCheck className="h-5 w-5" />
                                </div>
                                <h3 className="text-base font-semibold text-foreground">
                                    {editingIp
                                        ? 'Edit Whitelisted IP'
                                        : 'Whitelist New IP Address'}
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={handleCloseIpModal}
                                className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <form
                            onSubmit={handleIpFormSubmit}
                            className="mt-5 space-y-4"
                        >
                            {/* IP Address Field */}
                            <div>
                                <label className="block text-sm font-medium text-foreground">
                                    IP Address or CIDR Block{' '}
                                    <span className="text-destructive">*</span>
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. 192.168.1.1 or 10.0.0.0/24"
                                    value={ipForm.data.ip_address}
                                    onChange={(e) =>
                                        ipForm.setData(
                                            'ip_address',
                                            e.target.value,
                                        )
                                    }
                                    className={`mt-1.5 w-full rounded-lg border bg-background px-3 py-2 font-mono text-sm text-foreground placeholder:text-muted-foreground focus:ring-1 focus:outline-hidden ${
                                        ipForm.errors.ip_address
                                            ? 'border-destructive focus:border-destructive focus:ring-destructive'
                                            : 'border-input focus:border-ring focus:ring-ring'
                                    }`}
                                    required
                                />
                                {ipForm.errors.ip_address && (
                                    <p className="mt-1 text-xs text-destructive">
                                        {ipForm.errors.ip_address}
                                    </p>
                                )}
                                <p className="mt-1 text-xs text-muted-foreground">
                                    Supports single IPv4/IPv6 addresses or CIDR
                                    subnet notation.
                                </p>
                            </div>

                            {/* Label Field */}
                            <div>
                                <label className="block text-sm font-medium text-foreground">
                                    Label / Identifier{' '}
                                    <span className="text-destructive">*</span>
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. Headquarters Office, VPN Gateway"
                                    value={ipForm.data.label}
                                    onChange={(e) =>
                                        ipForm.setData('label', e.target.value)
                                    }
                                    className={`mt-1.5 w-full rounded-lg border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:ring-1 focus:outline-hidden ${
                                        ipForm.errors.label
                                            ? 'border-destructive focus:border-destructive focus:ring-destructive'
                                            : 'border-input focus:border-ring focus:ring-ring'
                                    }`}
                                    required
                                />
                                {ipForm.errors.label && (
                                    <p className="mt-1 text-xs text-destructive">
                                        {ipForm.errors.label}
                                    </p>
                                )}
                            </div>

                            {/* Description Field */}
                            <div>
                                <label className="block text-sm font-medium text-foreground">
                                    Description / Security Notes
                                </label>
                                <textarea
                                    rows={2}
                                    placeholder="Optional notes regarding team ownership or firewall rules..."
                                    value={ipForm.data.description}
                                    onChange={(e) =>
                                        ipForm.setData(
                                            'description',
                                            e.target.value,
                                        )
                                    }
                                    className="mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:ring-1 focus:ring-ring focus:outline-hidden"
                                />
                            </div>

                            {/* Active Toggle */}
                            <div className="flex items-center gap-3 pt-1">
                                <input
                                    type="checkbox"
                                    id="is_active_toggle"
                                    checked={ipForm.data.is_active}
                                    onChange={(e) =>
                                        ipForm.setData(
                                            'is_active',
                                            e.target.checked,
                                        )
                                    }
                                    className="h-4 w-4 rounded border-input text-primary focus:ring-ring"
                                />
                                <label
                                    htmlFor="is_active_toggle"
                                    className="cursor-pointer text-sm font-medium text-foreground"
                                >
                                    Enable this IP address immediately
                                </label>
                            </div>

                            {/* Modal Action Buttons */}
                            <div className="mt-6 flex items-center justify-end gap-3 border-t border-border pt-4">
                                <button
                                    type="button"
                                    onClick={handleCloseIpModal}
                                    className="rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={ipForm.processing}
                                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-xs hover:bg-primary/90 disabled:opacity-50"
                                >
                                    {ipForm.processing
                                        ? 'Saving...'
                                        : editingIp
                                          ? 'Update Whitelist'
                                          : 'Add to Whitelist'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
