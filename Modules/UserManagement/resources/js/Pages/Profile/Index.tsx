import {
    useState,
    useRef,
    useEffect,
    type FormEvent,
    type ChangeEvent,
} from 'react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { applyTheme, type ThemeColor, ThemeMode } from '@/lib/appearance';
import type { BrowserSession, SharedData } from '@/types';
import {
    User as UserIcon,
    Shield,
    Laptop,
    Smartphone,
    Tablet,
    Globe,
    Palette,
    Camera,
    Trash2,
    CheckCircle,
    AlertTriangle,
    Eye,
    EyeOff,
    LogOut,
    Lock,
    Save,
    Sun,
    Moon,
    KeyRound,
    Mail,
    Check,
    Copy,
    Sparkles,
} from 'lucide-react';

interface ProfileProps {
    mustVerifyEmail: boolean;
    status?: string | null;
    sessions: BrowserSession[];
}

export default function Index({ mustVerifyEmail, sessions }: ProfileProps) {
    const { auth, settings } = usePage<SharedData>().props;
    const user = auth?.user;

    const [activeTab, setActiveTab] = useState<
        'account' | 'security' | 'sessions' | 'appearance'
    >('account');
    const [copiedIp, setCopiedIp] = useState<string | null>(null);

    // Avatar state & ref
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
    const [avatarError, setAvatarError] = useState<string | null>(null);

    // Password visibility toggles
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Modals
    const [isLogoutOtherModalOpen, setIsLogoutOtherModalOpen] = useState(false);
    const [isDeleteAccountModalOpen, setIsDeleteAccountModalOpen] =
        useState(false);

    // Profile Details Form
    const profileForm = useForm({
        name: user?.name || '',
        email: user?.email || '',
    });

    // Password Update Form
    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    // Logout Other Sessions Form
    const logoutSessionsForm = useForm({
        password: '',
    });

    // Delete Account Form
    const deleteAccountForm = useForm({
        password: '',
    });

    // Appearance / Preferences Form
    const appearanceForm = useForm({
        theme: settings?.theme || 'system',
        theme_color: settings?.theme_color || 'neutral',
        language: settings?.language || 'en',
    });

    useEffect(() => {
        if (user) {
            profileForm.setData({
                name: user.name || '',
                email: user.email || '',
            });
        }
    }, [user?.name, user?.email]);

    // Handle Profile details submission
    const handleProfileSubmit = (e: FormEvent) => {
        e.preventDefault();
        profileForm.patch('/profile', {
            preserveScroll: true,
        });
    };

    // Handle Avatar selection & upload
    const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Upload to backend
        const formData = new FormData();
        formData.append('avatar', file);

        setAvatarError(null);
        setIsUploadingAvatar(true);
        router.post('/profile/avatar', formData, {
            preserveScroll: true,
            forceFormData: true,
            onError: (errors) =>
                setAvatarError(
                    errors.avatar || 'Unable to upload the profile picture.',
                ),
            onFinish: () => {
                setIsUploadingAvatar(false);
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
            },
        });
    };

    // Handle Avatar removal
    const handleRemoveAvatar = () => {
        if (confirm('Are you sure you want to remove your profile picture?')) {
            router.delete('/profile/avatar', {
                preserveScroll: true,
            });
        }
    };

    // Handle Password Update
    const handlePasswordSubmit = (e: FormEvent) => {
        e.preventDefault();
        passwordForm.put('/profile/password', {
            preserveScroll: true,
            onSuccess: () => {
                passwordForm.reset();
            },
        });
    };

    // Handle Logout Other Sessions
    const handleLogoutOtherSessions = (e: FormEvent) => {
        e.preventDefault();
        logoutSessionsForm.post('/profile/sessions/logout-others', {
            preserveScroll: true,
            onSuccess: () => {
                setIsLogoutOtherModalOpen(false);
                logoutSessionsForm.reset();
            },
        });
    };

    // Handle Delete Account
    const handleDeleteAccount = (e: FormEvent) => {
        e.preventDefault();
        deleteAccountForm.delete('/profile', {
            preserveScroll: true,
            onSuccess: () => {
                setIsDeleteAccountModalOpen(false);
            },
        });
    };

    // Handle Appearance Preview and Save
    const handleThemeChange = (newTheme: 'light' | 'dark' | 'system') => {
        appearanceForm.setData('theme', newTheme);
        applyTheme(newTheme, appearanceForm.data.theme_color as ThemeColor);
    };

    const handleColorChange = (newColor: ThemeColor) => {
        appearanceForm.setData('theme_color', newColor);
        applyTheme(
            appearanceForm.data.theme as 'light' | 'dark' | 'system',
            newColor,
        );
    };

    const handleSaveAppearance = (e: FormEvent) => {
        e.preventDefault();
        if (user?.roles?.includes('admin')) {
            router.post('/admin/settings', appearanceForm.data, {
                preserveScroll: true,
            });
        } else {
            // Store locally for regular users
            localStorage.setItem('app_theme', appearanceForm.data.theme);
            localStorage.setItem(
                'app_theme_color',
                appearanceForm.data.theme_color,
            );
            localStorage.setItem('app_language', appearanceForm.data.language);
            applyTheme(
                appearanceForm.data.theme as ThemeMode,
                appearanceForm.data.theme_color as ThemeColor,
            );
        }
    };

    const handleCopyIp = async (ip: string) => {
        await navigator.clipboard.writeText(ip);
        setCopiedIp(ip);
        setTimeout(() => setCopiedIp(null), 2000);
    };

    const getDeviceIcon = (session: BrowserSession) => {
        if (session.agent.is_mobile) {
            return <Smartphone className="h-5 w-5 text-primary" />;
        }
        if (session.agent.is_tablet) {
            return <Tablet className="h-5 w-5 text-primary" />;
        }
        if (session.agent.is_desktop) {
            return <Laptop className="h-5 w-5 text-primary" />;
        }
        return <Globe className="h-5 w-5 text-muted-foreground" />;
    };

    const brandColors: {
        id: ThemeColor;
        name: string;
        bg: string;
        border: string;
    }[] = [
        {
            id: 'neutral',
            name: 'Neutral',
            bg: 'bg-zinc-900 dark:bg-zinc-100',
            border: 'border-zinc-900 dark:border-zinc-100',
        },
        {
            id: 'blue',
            name: 'Blue',
            bg: 'bg-blue-600',
            border: 'border-blue-600',
        },
        {
            id: 'emerald',
            name: 'Emerald',
            bg: 'bg-emerald-600',
            border: 'border-emerald-600',
        },
        {
            id: 'violet',
            name: 'Violet',
            bg: 'bg-violet-600',
            border: 'border-violet-600',
        },
        {
            id: 'rose',
            name: 'Rose',
            bg: 'bg-rose-600',
            border: 'border-rose-600',
        },
        {
            id: 'amber',
            name: 'Amber',
            bg: 'bg-amber-600',
            border: 'border-amber-600',
        },
    ];

    const currentAvatarUrl =
        user?.avatar_url || (user?.avatar ? `/storage/${user.avatar}` : null);

    return (
        <AppLayout
            title="My Profile"
            subtitle="Manage your personal profile details, security credentials, active sessions, and preferences."
            breadcrumbs={[
                {
                    label: 'Dashboard',
                    href: user?.roles?.includes('admin')
                        ? '/admin/dashboard'
                        : '/',
                },
                { label: 'Profile' },
            ]}
        >
            <Head title="My Profile" />

            <div className="space-y-6">
                {/* Profile Header Summary Card */}
                <div className="rounded-xl border border-border bg-card p-6 shadow-xs sm:p-8">
                    <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-5">
                            <div className="group relative">
                                <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-primary/20 bg-primary/10 text-2xl font-bold text-primary shadow-xs">
                                    {currentAvatarUrl ? (
                                        <img
                                            src={currentAvatarUrl}
                                            alt={user?.name || 'User'}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <span>
                                            {user?.name
                                                ? user.name
                                                      .charAt(0)
                                                      .toUpperCase()
                                                : 'U'}
                                        </span>
                                    )}
                                </div>
                                <button
                                    type="button"
                                    onClick={() =>
                                        fileInputRef.current?.click()
                                    }
                                    disabled={isUploadingAvatar}
                                    className="absolute inset-0 flex cursor-pointer items-center justify-center rounded-full bg-black/50 text-white opacity-0 transition-opacity group-hover:opacity-100"
                                    title="Change Photo"
                                >
                                    <Camera className="h-6 w-6" />
                                </button>
                            </div>
                            <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                                        {user?.name}
                                    </h2>
                                    {user?.roles && user.roles.length > 0 && (
                                        <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary capitalize">
                                            {user.roles[0]}
                                        </span>
                                    )}
                                </div>
                                <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                    <Mail className="h-4 w-4" />
                                    <span>{user?.email}</span>
                                </p>
                            </div>
                        </div>

                        {/* Quick Tab Switcher Badges */}
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1 rounded-md bg-muted px-2.5 py-1 font-medium">
                                <Shield className="h-3.5 w-3.5 text-primary" />
                                <span>
                                    {user?.email_verified_at
                                        ? 'Verified Account'
                                        : 'Unverified Email'}
                                </span>
                            </span>
                            <span className="flex items-center gap-1 rounded-md bg-muted px-2.5 py-1 font-medium">
                                <Laptop className="h-3.5 w-3.5 text-primary" />
                                <span>
                                    {sessions.length} Active{' '}
                                    {sessions.length === 1
                                        ? 'Session'
                                        : 'Sessions'}
                                </span>
                            </span>
                        </div>
                    </div>
                </div>

                {/* Tabs Navigation */}
                <div className="flex border-b border-border">
                    <button
                        type="button"
                        onClick={() => setActiveTab('account')}
                        className={`flex cursor-pointer items-center gap-2 border-b-2 px-5 py-3 text-sm font-semibold transition-colors ${
                            activeTab === 'account'
                                ? 'border-primary text-primary'
                                : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground'
                        }`}
                    >
                        <UserIcon className="h-4 w-4" />
                        <span>Account</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('security')}
                        className={`flex cursor-pointer items-center gap-2 border-b-2 px-5 py-3 text-sm font-semibold transition-colors ${
                            activeTab === 'security'
                                ? 'border-primary text-primary'
                                : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground'
                        }`}
                    >
                        <Shield className="h-4 w-4" />
                        <span>Security</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('sessions')}
                        className={`flex cursor-pointer items-center gap-2 border-b-2 px-5 py-3 text-sm font-semibold transition-colors ${
                            activeTab === 'sessions'
                                ? 'border-primary text-primary'
                                : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground'
                        }`}
                    >
                        <Laptop className="h-4 w-4" />
                        <span>Sessions</span>
                        <span className="rounded-full bg-muted px-1.5 py-0.5 text-xs font-bold text-muted-foreground">
                            {sessions.length}
                        </span>
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('appearance')}
                        className={`flex cursor-pointer items-center gap-2 border-b-2 px-5 py-3 text-sm font-semibold transition-colors ${
                            activeTab === 'appearance'
                                ? 'border-primary text-primary'
                                : 'border-transparent text-muted-foreground hover:border-border hover:text-foreground'
                        }`}
                    >
                        <Palette className="h-4 w-4" />
                        <span>Appearance</span>
                    </button>
                </div>

                {/* TAB 1: ACCOUNT */}
                {activeTab === 'account' && (
                    <div className="space-y-6">
                        {/* Hidden File Input for Avatar */}
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleAvatarChange}
                            accept="image/png,image/jpeg,image/jpg,image/webp,image/gif"
                            className="hidden"
                        />

                        {/* Profile Photo Card */}
                        <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <h3 className="text-base font-semibold text-foreground">
                                        Profile Photo
                                    </h3>
                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                        Upload a photo to personalize your
                                        account. Supported formats: JPG, PNG,
                                        WEBP, GIF (Max 2MB).
                                    </p>
                                </div>

                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            fileInputRef.current?.click()
                                        }
                                        disabled={isUploadingAvatar}
                                        className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 disabled:opacity-50"
                                    >
                                        <Camera className="h-4 w-4" />
                                        <span>
                                            {isUploadingAvatar
                                                ? 'Uploading...'
                                                : 'Upload Photo'}
                                        </span>
                                    </button>

                                    {user?.avatar && (
                                        <button
                                            type="button"
                                            onClick={handleRemoveAvatar}
                                            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/20"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                            <span>Remove</span>
                                        </button>
                                    )}
                                </div>
                            </div>
                            {avatarError && (
                                <p
                                    role="alert"
                                    className="mt-2 text-xs text-destructive"
                                >
                                    {avatarError}
                                </p>
                            )}
                        </div>

                        {/* Account Details Form */}
                        <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                            <div className="border-b border-border pb-4">
                                <h3 className="text-base font-semibold text-foreground">
                                    Profile Information
                                </h3>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    Update your account's display name and
                                    primary contact email address.
                                </p>
                            </div>

                            <form
                                onSubmit={handleProfileSubmit}
                                className="mt-6 space-y-5"
                            >
                                <div className="space-y-1.5">
                                    <label
                                        htmlFor="name"
                                        className="text-sm font-medium text-foreground"
                                    >
                                        Full Name
                                    </label>
                                    <input
                                        id="name"
                                        type="text"
                                        value={profileForm.data.name}
                                        onChange={(e) =>
                                            profileForm.setData(
                                                'name',
                                                e.target.value,
                                            )
                                        }
                                        required
                                        className="w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm text-foreground shadow-xs transition-colors focus:border-primary focus:ring-1 focus:ring-primary focus:outline-hidden"
                                        placeholder="Enter your full name"
                                    />
                                    {profileForm.errors.name && (
                                        <p className="text-xs text-destructive">
                                            {profileForm.errors.name}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-1.5">
                                    <label
                                        htmlFor="email"
                                        className="text-sm font-medium text-foreground"
                                    >
                                        Email Address
                                    </label>
                                    <input
                                        id="email"
                                        type="email"
                                        value={profileForm.data.email}
                                        onChange={(e) =>
                                            profileForm.setData(
                                                'email',
                                                e.target.value,
                                            )
                                        }
                                        required
                                        className="w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm text-foreground shadow-xs transition-colors focus:border-primary focus:ring-1 focus:ring-primary focus:outline-hidden"
                                        placeholder="Enter your email address"
                                    />
                                    {profileForm.errors.email && (
                                        <p className="text-xs text-destructive">
                                            {profileForm.errors.email}
                                        </p>
                                    )}
                                </div>

                                {mustVerifyEmail &&
                                    user?.email_verified_at === null && (
                                        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-900/50 dark:bg-amber-950/20">
                                            <div className="flex items-start gap-3">
                                                <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                                                <div className="space-y-1">
                                                    <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
                                                        Your email address is
                                                        unverified.
                                                    </p>
                                                    <p className="text-xs text-amber-700 dark:text-amber-400">
                                                        Please verify your email
                                                        to unlock all account
                                                        capabilities.
                                                    </p>
                                                    <Link
                                                        href="/email/verification-notification"
                                                        method="post"
                                                        as="button"
                                                        className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-amber-700 dark:bg-amber-500 dark:text-zinc-950"
                                                    >
                                                        <Mail className="h-3.5 w-3.5" />
                                                        <span>
                                                            Resend Verification
                                                            Email
                                                        </span>
                                                    </Link>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                <div className="flex items-center justify-end gap-3 pt-2">
                                    {profileForm.recentlySuccessful && (
                                        <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                            <CheckCircle className="h-4 w-4" />
                                            <span>Saved successfully.</span>
                                        </span>
                                    )}
                                    <button
                                        type="submit"
                                        disabled={profileForm.processing}
                                        className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 disabled:opacity-50"
                                    >
                                        <Save className="h-4 w-4" />
                                        <span>
                                            {profileForm.processing
                                                ? 'Saving...'
                                                : 'Save Changes'}
                                        </span>
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* TAB 2: SECURITY */}
                {activeTab === 'security' && (
                    <div className="space-y-6">
                        {/* Update Password Card */}
                        <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                            <div className="border-b border-border pb-4">
                                <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
                                    <KeyRound className="h-4 w-4 text-primary" />
                                    <span>Update Password</span>
                                </h3>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    Ensure your account is protected with a
                                    strong, distinct password.
                                </p>
                            </div>

                            <form
                                onSubmit={handlePasswordSubmit}
                                className="mt-6 space-y-5"
                            >
                                <div className="space-y-1.5">
                                    <label
                                        htmlFor="current_password"
                                        className="text-sm font-medium text-foreground"
                                    >
                                        Current Password
                                    </label>
                                    <div className="relative">
                                        <input
                                            id="current_password"
                                            type={
                                                showCurrentPassword
                                                    ? 'text'
                                                    : 'password'
                                            }
                                            value={
                                                passwordForm.data
                                                    .current_password
                                            }
                                            onChange={(e) =>
                                                passwordForm.setData(
                                                    'current_password',
                                                    e.target.value,
                                                )
                                            }
                                            required
                                            className="w-full rounded-lg border border-input bg-background px-3.5 py-2 pr-10 text-sm text-foreground shadow-xs transition-colors focus:border-primary focus:ring-1 focus:ring-primary focus:outline-hidden"
                                            placeholder="Enter your current password"
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowCurrentPassword(
                                                    !showCurrentPassword,
                                                )
                                            }
                                            className="absolute inset-y-0 right-0 flex cursor-pointer items-center pr-3 text-muted-foreground hover:text-foreground"
                                            tabIndex={-1}
                                        >
                                            {showCurrentPassword ? (
                                                <EyeOff className="h-4 w-4" />
                                            ) : (
                                                <Eye className="h-4 w-4" />
                                            )}
                                        </button>
                                    </div>
                                    {passwordForm.errors.current_password && (
                                        <p className="text-xs text-destructive">
                                            {
                                                passwordForm.errors
                                                    .current_password
                                            }
                                        </p>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <label
                                            htmlFor="new_password"
                                            className="text-sm font-medium text-foreground"
                                        >
                                            New Password
                                        </label>
                                        <div className="relative">
                                            <input
                                                id="new_password"
                                                type={
                                                    showNewPassword
                                                        ? 'text'
                                                        : 'password'
                                                }
                                                value={
                                                    passwordForm.data.password
                                                }
                                                onChange={(e) =>
                                                    passwordForm.setData(
                                                        'password',
                                                        e.target.value,
                                                    )
                                                }
                                                required
                                                className="w-full rounded-lg border border-input bg-background px-3.5 py-2 pr-10 text-sm text-foreground shadow-xs transition-colors focus:border-primary focus:ring-1 focus:ring-primary focus:outline-hidden"
                                                placeholder="Enter new password"
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setShowNewPassword(
                                                        !showNewPassword,
                                                    )
                                                }
                                                className="absolute inset-y-0 right-0 flex cursor-pointer items-center pr-3 text-muted-foreground hover:text-foreground"
                                                tabIndex={-1}
                                            >
                                                {showNewPassword ? (
                                                    <EyeOff className="h-4 w-4" />
                                                ) : (
                                                    <Eye className="h-4 w-4" />
                                                )}
                                            </button>
                                        </div>
                                        {passwordForm.errors.password && (
                                            <p className="text-xs text-destructive">
                                                {passwordForm.errors.password}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-1.5">
                                        <label
                                            htmlFor="password_confirmation"
                                            className="text-sm font-medium text-foreground"
                                        >
                                            Confirm New Password
                                        </label>
                                        <div className="relative">
                                            <input
                                                id="password_confirmation"
                                                type={
                                                    showConfirmPassword
                                                        ? 'text'
                                                        : 'password'
                                                }
                                                value={
                                                    passwordForm.data
                                                        .password_confirmation
                                                }
                                                onChange={(e) =>
                                                    passwordForm.setData(
                                                        'password_confirmation',
                                                        e.target.value,
                                                    )
                                                }
                                                required
                                                className="w-full rounded-lg border border-input bg-background px-3.5 py-2 pr-10 text-sm text-foreground shadow-xs transition-colors focus:border-primary focus:ring-1 focus:ring-primary focus:outline-hidden"
                                                placeholder="Confirm new password"
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setShowConfirmPassword(
                                                        !showConfirmPassword,
                                                    )
                                                }
                                                className="absolute inset-y-0 right-0 flex cursor-pointer items-center pr-3 text-muted-foreground hover:text-foreground"
                                                tabIndex={-1}
                                            >
                                                {showConfirmPassword ? (
                                                    <EyeOff className="h-4 w-4" />
                                                ) : (
                                                    <Eye className="h-4 w-4" />
                                                )}
                                            </button>
                                        </div>
                                        {passwordForm.errors
                                            .password_confirmation && (
                                            <p className="text-xs text-destructive">
                                                {
                                                    passwordForm.errors
                                                        .password_confirmation
                                                }
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center justify-end gap-3 pt-2">
                                    {passwordForm.recentlySuccessful && (
                                        <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                            <CheckCircle className="h-4 w-4" />
                                            <span>
                                                Password updated successfully.
                                            </span>
                                        </span>
                                    )}
                                    <button
                                        type="submit"
                                        disabled={passwordForm.processing}
                                        className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 disabled:opacity-50"
                                    >
                                        <Lock className="h-4 w-4" />
                                        <span>
                                            {passwordForm.processing
                                                ? 'Updating...'
                                                : 'Update Password'}
                                        </span>
                                    </button>
                                </div>
                            </form>
                        </div>

                        {/* Danger Zone: Delete Account */}
                        <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-6 shadow-xs">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                <div className="space-y-1">
                                    <h3 className="flex items-center gap-2 text-base font-semibold text-destructive">
                                        <AlertTriangle className="h-4 w-4" />
                                        <span>Delete Account</span>
                                    </h3>
                                    <p className="text-xs text-muted-foreground">
                                        Permanently remove your account and all
                                        associated data. This action is
                                        irreversible.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setIsDeleteAccountModalOpen(true)
                                    }
                                    className="text-destructive-foreground inline-flex cursor-pointer items-center gap-2 rounded-lg bg-destructive px-4 py-2 text-sm font-semibold shadow-xs transition-colors hover:bg-destructive/90"
                                >
                                    <Trash2 className="h-4 w-4" />
                                    <span>Delete Account</span>
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 3: SESSIONS */}
                {activeTab === 'sessions' && (
                    <div className="space-y-6">
                        <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                            <div className="flex flex-col gap-4 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
                                        <Laptop className="h-4 w-4 text-primary" />
                                        <span>Browser Sessions</span>
                                    </h3>
                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                        Monitor and terminate active sessions
                                        across devices and browsers to protect
                                        your account.
                                    </p>
                                </div>

                                {sessions.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setIsLogoutOtherModalOpen(true)
                                        }
                                        className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium text-foreground shadow-xs transition-colors hover:bg-muted"
                                    >
                                        <LogOut className="h-4 w-4 text-destructive" />
                                        <span>Log Out Other Sessions</span>
                                    </button>
                                )}
                            </div>

                            {/* Session list */}
                            <div className="mt-6 space-y-4">
                                {sessions.length === 0 ? (
                                    <div className="py-8 text-center text-sm text-muted-foreground">
                                        No active sessions recorded in the
                                        database.
                                    </div>
                                ) : (
                                    sessions.map((session) => (
                                        <div
                                            key={session.id}
                                            className={`flex flex-col gap-4 rounded-xl border p-4 transition-colors sm:flex-row sm:items-center sm:justify-between ${
                                                session.is_current_device
                                                    ? 'border-primary/40 bg-primary/5 dark:bg-primary/10'
                                                    : 'border-border bg-card hover:bg-muted/30'
                                            }`}
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-background shadow-xs">
                                                    {getDeviceIcon(session)}
                                                </div>

                                                <div className="space-y-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="text-sm font-semibold text-foreground">
                                                            {
                                                                session.agent
                                                                    .platform
                                                            }{' '}
                                                            —{' '}
                                                            {
                                                                session.agent
                                                                    .browser
                                                            }
                                                        </span>
                                                        {session.is_current_device ? (
                                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                                                                <Check className="h-3 w-3" />
                                                                <span>
                                                                    This Device
                                                                </span>
                                                            </span>
                                                        ) : (
                                                            <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                                                                Active Device
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                                                        {session.ip_address && (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleCopyIp(
                                                                        session.ip_address!,
                                                                    )
                                                                }
                                                                className="inline-flex cursor-pointer items-center gap-1 font-mono transition-colors hover:text-foreground"
                                                                title="Copy IP Address"
                                                            >
                                                                <span>
                                                                    {
                                                                        session.ip_address
                                                                    }
                                                                </span>
                                                                {copiedIp ===
                                                                session.ip_address ? (
                                                                    <Check className="h-3 w-3 text-emerald-500" />
                                                                ) : (
                                                                    <Copy className="h-3 w-3 opacity-60" />
                                                                )}
                                                            </button>
                                                        )}
                                                        <span>•</span>
                                                        <span>
                                                            Last active{' '}
                                                            {
                                                                session.last_active
                                                            }
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 4: APPEARANCE */}
                {activeTab === 'appearance' && (
                    <div className="space-y-6">
                        <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
                            <div className="border-b border-border pb-4">
                                <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
                                    <Palette className="h-4 w-4 text-primary" />
                                    <span>Theme & Appearance</span>
                                </h3>
                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    Customize your visual theme and primary
                                    brand accent palette.
                                </p>
                            </div>

                            <form
                                onSubmit={handleSaveAppearance}
                                className="mt-6 space-y-6"
                            >
                                {/* Mode Selection */}
                                <div className="space-y-3">
                                    <label className="text-sm font-medium text-foreground">
                                        Interface Mode
                                    </label>
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleThemeChange('light')
                                            }
                                            className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 text-left transition-colors ${
                                                appearanceForm.data.theme ===
                                                'light'
                                                    ? 'border-primary bg-primary/5 text-primary shadow-xs'
                                                    : 'border-border bg-card text-foreground hover:bg-muted/50'
                                            }`}
                                        >
                                            <Sun className="h-5 w-5 shrink-0" />
                                            <div>
                                                <p className="text-sm font-semibold">
                                                    Light
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    Crisp daytime styling
                                                </p>
                                            </div>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleThemeChange('dark')
                                            }
                                            className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 text-left transition-colors ${
                                                appearanceForm.data.theme ===
                                                'dark'
                                                    ? 'border-primary bg-primary/5 text-primary shadow-xs'
                                                    : 'border-border bg-card text-foreground hover:bg-muted/50'
                                            }`}
                                        >
                                            <Moon className="h-5 w-5 shrink-0" />
                                            <div>
                                                <p className="text-sm font-semibold">
                                                    Dark
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    Low-light contrast
                                                </p>
                                            </div>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleThemeChange('system')
                                            }
                                            className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 text-left transition-colors ${
                                                appearanceForm.data.theme ===
                                                'system'
                                                    ? 'border-primary bg-primary/5 text-primary shadow-xs'
                                                    : 'border-border bg-card text-foreground hover:bg-muted/50'
                                            }`}
                                        >
                                            <Laptop className="h-5 w-5 shrink-0" />
                                            <div>
                                                <p className="text-sm font-semibold">
                                                    System
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    Matches OS preference
                                                </p>
                                            </div>
                                        </button>
                                    </div>
                                </div>

                                {/* Color Palette */}
                                <div className="space-y-3">
                                    <label className="text-sm font-medium text-foreground">
                                        Brand & Accent Color
                                    </label>
                                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
                                        {brandColors.map((color) => (
                                            <button
                                                key={color.id}
                                                type="button"
                                                onClick={() =>
                                                    handleColorChange(color.id)
                                                }
                                                className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3 text-left transition-colors ${
                                                    appearanceForm.data
                                                        .theme_color ===
                                                    color.id
                                                        ? 'border-primary bg-primary/5 ring-1 ring-primary'
                                                        : 'border-border bg-card hover:bg-muted/50'
                                                }`}
                                            >
                                                <span
                                                    className={`h-4 w-4 shrink-0 rounded-full ${color.bg}`}
                                                />
                                                <span className="truncate text-xs font-semibold text-foreground">
                                                    {color.name}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex items-center justify-end gap-3 pt-2">
                                    <button
                                        type="submit"
                                        className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
                                    >
                                        <Sparkles className="h-4 w-4" />
                                        <span>Save Appearance</span>
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>

            {/* MODAL: Log Out Other Sessions */}
            {isLogoutOtherModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-md animate-in rounded-2xl border border-border bg-card p-6 shadow-xl fade-in-0 zoom-in-95">
                        <h3 className="text-lg font-bold text-foreground">
                            Log Out Other Browser Sessions
                        </h3>
                        <p className="mt-1 text-xs text-muted-foreground">
                            Please enter your password to confirm you want to
                            log out of your other browser sessions across all
                            devices.
                        </p>

                        <form
                            onSubmit={handleLogoutOtherSessions}
                            className="mt-5 space-y-4"
                        >
                            <div className="space-y-1.5">
                                <label
                                    htmlFor="session_password"
                                    className="text-xs font-semibold text-foreground"
                                >
                                    Your Password
                                </label>
                                <input
                                    id="session_password"
                                    type="password"
                                    value={logoutSessionsForm.data.password}
                                    onChange={(e) =>
                                        logoutSessionsForm.setData(
                                            'password',
                                            e.target.value,
                                        )
                                    }
                                    required
                                    className="w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm text-foreground shadow-xs focus:border-primary focus:ring-1 focus:ring-primary focus:outline-hidden"
                                    placeholder="Enter current password"
                                    autoFocus
                                />
                                {logoutSessionsForm.errors.password && (
                                    <p className="text-xs text-destructive">
                                        {logoutSessionsForm.errors.password}
                                    </p>
                                )}
                            </div>

                            <div className="flex items-center justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsLogoutOtherModalOpen(false);
                                        logoutSessionsForm.reset();
                                    }}
                                    className="cursor-pointer rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={logoutSessionsForm.processing}
                                    className="cursor-pointer rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-xs hover:bg-primary/90 disabled:opacity-50"
                                >
                                    {logoutSessionsForm.processing
                                        ? 'Logging out...'
                                        : 'Log Out Other Devices'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: Delete Account */}
            {isDeleteAccountModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-md animate-in rounded-2xl border border-destructive/30 bg-card p-6 shadow-xl fade-in-0 zoom-in-95">
                        <div className="flex items-center gap-3 text-destructive">
                            <AlertTriangle className="h-6 w-6" />
                            <h3 className="text-lg font-bold">
                                Delete Account Confirmation
                            </h3>
                        </div>
                        <p className="mt-2 text-xs text-muted-foreground">
                            Are you sure you want to delete your account? All
                            your resources and data will be permanently wiped.
                            Please enter your password to confirm.
                        </p>

                        <form
                            onSubmit={handleDeleteAccount}
                            className="mt-5 space-y-4"
                        >
                            <div className="space-y-1.5">
                                <label
                                    htmlFor="delete_password"
                                    className="text-xs font-semibold text-foreground"
                                >
                                    Confirm Password
                                </label>
                                <input
                                    id="delete_password"
                                    type="password"
                                    value={deleteAccountForm.data.password}
                                    onChange={(e) =>
                                        deleteAccountForm.setData(
                                            'password',
                                            e.target.value,
                                        )
                                    }
                                    required
                                    className="w-full rounded-lg border border-input bg-background px-3.5 py-2 text-sm text-foreground shadow-xs focus:border-destructive focus:ring-1 focus:ring-destructive focus:outline-hidden"
                                    placeholder="Enter your password"
                                    autoFocus
                                />
                                {deleteAccountForm.errors.password && (
                                    <p className="text-xs text-destructive">
                                        {deleteAccountForm.errors.password}
                                    </p>
                                )}
                            </div>

                            <div className="flex items-center justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsDeleteAccountModalOpen(false);
                                        deleteAccountForm.reset();
                                    }}
                                    className="cursor-pointer rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={deleteAccountForm.processing}
                                    className="text-destructive-foreground cursor-pointer rounded-lg bg-destructive px-4 py-2 text-sm font-semibold shadow-xs hover:bg-destructive/90 disabled:opacity-50"
                                >
                                    {deleteAccountForm.processing
                                        ? 'Deleting...'
                                        : 'Permanently Delete Account'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
