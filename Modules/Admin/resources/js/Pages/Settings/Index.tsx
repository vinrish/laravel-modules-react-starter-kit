import { useState, useEffect } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { applyTheme, type ThemeColor } from '@/lib/appearance';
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
    Copy,
    Check,
    Sparkles,
    X,
} from 'lucide-react';

interface IndexProps {
    settings: SystemSettings;
    whitelistedIps: PaginatedData<WhitelistedIp>;
    stats: SettingStats;
    languages: LanguageOption[];
    timezones: string[];
    currentIp: string;
    filters: SettingsFilters;
}

export default function Index({
    settings,
    whitelistedIps,
    // stats,
    languages,
    timezones,
    currentIp,
    filters,
}: IndexProps) {
    const [activeTab, setActiveTab] = useState<'ips' | 'theme' | 'language'>(
        'ips',
    );
    const [search, setSearch] = useState(filters.search || '');
    const [selectedStatus, setSelectedStatus] = useState(filters.status || '');
    const [copiedIp, setCopiedIp] = useState<string | null>(null);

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

    // Theme form
    const themeForm = useForm({
        theme: settings.theme || 'system',
        theme_color: settings.theme_color || 'neutral',
    });

    useEffect(() => {
        themeForm.setData({
            theme: settings.theme || 'system',
            theme_color: settings.theme_color || 'neutral',
        });
    }, [settings.theme, settings.theme_color]);

    // Localization form
    const languageForm = useForm({
        language: settings.language || 'en',
        fallback_language: settings.fallback_language || 'en',
        timezone: settings.timezone || 'UTC',
        date_format: settings.date_format || 'YYYY-MM-DD',
        time_format: settings.time_format || '24h',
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
        applyTheme(newTheme, themeForm.data.theme_color as ThemeColor);
    };

    const handleSelectThemeColor = (newColor: ThemeColor) => {
        themeForm.setData('theme_color', newColor);
        applyTheme(themeForm.data.theme, newColor);
    };

    const handleSaveTheme = (e: React.FormEvent) => {
        e.preventDefault();
        themeForm.post('/admin/settings', {
            preserveScroll: true,
            onSuccess: () => {
                applyTheme(
                    themeForm.data.theme,
                    themeForm.data.theme_color as ThemeColor,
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
            subtitle="Manage access controls, appearance, and localization."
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
                    </nav>
                </div>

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
