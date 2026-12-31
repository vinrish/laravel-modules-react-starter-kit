import { Eye, EyeOff, KeyRound, Mail } from 'lucide-react';
import AuthDivider from '../Components/AuthDivider';
import AuthField from '../Components/AuthField';
import Checkbox from '../Components/Checkbox';
import PrimaryButton from '../Components/PrimaryButton';
import SocialAuthButton from '../Components/SocialAuthButton';
import AuthLayout from '../Layouts/AuthLayout';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useState, type FormEventHandler } from 'react';
import google from '@/routes/auth/google';
import type { SharedData } from '@/types';

interface LoginProps {
    canResetPassword?: boolean;
    canLoginWithGoogle?: boolean;
    status?: string | null;
}

export default function Login({
    canResetPassword,
    canLoginWithGoogle,
    status,
}: LoginProps) {
    const { props } = usePage<SharedData>();
    const isMidnightLayout = props.settings?.auth_layout === 'split-midnight';
    const appName = props.name ?? 'workspace';
    const [showPassword, setShowPassword] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post('/login', {
            onFinish: () => reset('password'),
        });
    };

    return (
        <AuthLayout
            title={isMidnightLayout ? 'Welcome Back' : 'Log in to your account'}
            description={
                isMidnightLayout
                    ? `Sign in to your ${appName} account`
                    : 'Welcome back! Please enter your details.'
            }
        >
            <Head title="Log in" />

            {status && (
                <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-600 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-400">
                    {status}
                </div>
            )}

            {canLoginWithGoogle && (
                <div className="space-y-5">
                    <SocialAuthButton
                        href={google.redirect.url()}
                        className={
                            isMidnightLayout
                                ? ''
                                : 'border-border bg-background text-foreground hover:bg-muted'
                        }
                        icon={<GoogleMark />}
                    >
                        Continue with Google
                    </SocialAuthButton>
                    <AuthDivider
                        label="or sign in with email"
                        isDark={isMidnightLayout}
                    />
                </div>
            )}

            <form
                onSubmit={submit}
                className={isMidnightLayout ? 'space-y-5' : 'space-y-4'}
            >
                <AuthField
                    id="email"
                    label={isMidnightLayout ? 'Email address' : 'Email'}
                    type="email"
                    name="email"
                    value={data.email}
                    placeholder={
                        isMidnightLayout ? 'you@company.com' : undefined
                    }
                    inputClassName={
                        isMidnightLayout
                            ? 'h-11 rounded-lg border-[#414141] bg-[#2b2b2b] pr-3 text-white placeholder:text-white/50 focus:border-[#4b88ff] focus:ring-2 focus:ring-[#4b88ff]'
                            : 'mt-1 block w-full'
                    }
                    leadingIcon={
                        isMidnightLayout ? (
                            <Mail
                                aria-hidden="true"
                                className="size-4 text-white/55"
                            />
                        ) : undefined
                    }
                    autoComplete="username"
                    isFocused={true}
                    onChange={(e) => setData('email', e.target.value)}
                    error={errors.email}
                    required
                />

                <AuthField
                    id="password"
                    label="Password"
                    labelAction={
                        canResetPassword && (
                            <Link
                                href="/forgot-password"
                                className={`text-xs font-medium text-primary hover:text-primary/80 focus:underline focus:outline-none ${isMidnightLayout ? 'text-[#a5a2ff] hover:text-[#c3bfff]' : ''}`}
                            >
                                Forgot password?
                            </Link>
                        )
                    }
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={data.password}
                    placeholder={isMidnightLayout ? '••••••••' : undefined}
                    inputClassName={
                        isMidnightLayout
                            ? 'h-11 rounded-lg border-[#414141] bg-[#2b2b2b] text-white placeholder:text-white/50 focus:border-[#4b88ff] focus:ring-2 focus:ring-[#4b88ff]'
                            : 'mt-1 block w-full'
                    }
                    leadingIcon={
                        isMidnightLayout ? (
                            <KeyRound
                                aria-hidden="true"
                                className="size-4 text-white/55"
                            />
                        ) : undefined
                    }
                    endAdornment={
                        isMidnightLayout && (
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={
                                    showPassword
                                        ? 'Hide password'
                                        : 'Show password'
                                }
                                className="flex items-center text-white/55 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4b88ff]"
                            >
                                {showPassword ? (
                                    <EyeOff
                                        aria-hidden="true"
                                        className="size-4"
                                    />
                                ) : (
                                    <Eye
                                        aria-hidden="true"
                                        className="size-4"
                                    />
                                )}
                            </button>
                        )
                    }
                    autoComplete="current-password"
                    onChange={(e) => setData('password', e.target.value)}
                    error={errors.password}
                    required
                />

                <div className="flex items-center justify-between">
                    <label className="flex cursor-pointer items-center gap-2">
                        <Checkbox
                            name="remember"
                            checked={data.remember}
                            className={
                                isMidnightLayout
                                    ? 'border-[#454545] bg-[#2d2d2d] accent-[#c3bfff]'
                                    : ''
                            }
                            onChange={(e) =>
                                setData('remember', e.target.checked)
                            }
                        />
                        <span
                            className={`text-sm text-muted-foreground ${isMidnightLayout ? 'text-white/85' : ''}`}
                        >
                            {isMidnightLayout
                                ? 'Keep me signed in'
                                : 'Remember me'}
                        </span>
                    </label>
                </div>

                <div className="pt-2">
                    <PrimaryButton
                        className={`w-full ${isMidnightLayout ? 'h-10 rounded-lg bg-[#c3bfff] text-[#151525] hover:bg-[#d0ccff] focus:ring-[#4b88ff] focus:ring-offset-0' : ''}`}
                        disabled={processing}
                    >
                        {processing ? 'Logging in...' : 'Log in'}
                    </PrimaryButton>
                </div>

                <div className="pt-2 text-center text-sm text-muted-foreground">
                    Don't have an account?{' '}
                    <Link
                        href="/register"
                        className={`font-medium text-primary hover:text-primary/80 focus:underline focus:outline-none ${isMidnightLayout ? 'text-[#a5a2ff] hover:text-[#c3bfff]' : ''}`}
                    >
                        Sign up
                    </Link>
                </div>
            </form>
        </AuthLayout>
    );
}

function GoogleMark() {
    return (
        <svg aria-hidden="true" viewBox="0 0 48 48" className="size-4">
            <path
                fill="#4285F4"
                d="M43.611 20.083H42V20H24v8h11.303C33.655 32.657 29.223 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.084 5.053 29.284 3 24 3 12.402 3 3 12.402 3 24s9.402 21 21 21c10.493 0 20-7.637 20-21 0-1.341-.138-2.65-.389-3.917z"
            />
            <path
                fill="#34A853"
                d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.084 5.053 29.284 3 24 3 15.983 3 9.036 7.528 6.306 14.691z"
            />
            <path
                fill="#FBBC05"
                d="M24 45c5.185 0 9.863-1.984 13.409-5.218l-6.19-5.238C29.16 36.31 26.714 37 24 37c-5.2 0-9.62-3.33-11.28-7.97l-6.52 5.03C9 40.2 16 45 24 45z"
            />
            <path
                fill="#EA4335"
                d="M45 24c0-1.34-.14-2.65-.39-3.92H24v8h11.3c-.8 2.5-2.33 4.6-4.39 6.11l6.2 5.24C41 35.6 45 30.3 45 24z"
            />
        </svg>
    );
}
