import { Eye, EyeOff, KeyRound, Mail } from 'lucide-react';
import Checkbox from '../Components/Checkbox';
import InputError from '../Components/InputError';
import InputLabel from '../Components/InputLabel';
import PrimaryButton from '../Components/PrimaryButton';
import TextInput from '../Components/TextInput';
import AuthLayout from '../Layouts/AuthLayout';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useState, type FormEventHandler } from 'react';
import type { SharedData } from '@/types';

interface LoginProps {
    canResetPassword?: boolean;
    status?: string | null;
}

export default function Login({ canResetPassword, status }: LoginProps) {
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

            {isMidnightLayout && (
                <div className="space-y-5">
                    <button
                        type="button"
                        disabled
                        title="Google sign-in is not configured"
                        className="flex h-10 w-full items-center justify-center gap-3 rounded-lg border border-[#414141] bg-[#252525] text-sm font-semibold text-white/90 transition-colors disabled:cursor-not-allowed"
                    >
                        <GoogleMark />
                        Continue with Google
                    </button>
                    <div className="flex items-center gap-3 text-xs text-white/50">
                        <span className="h-px flex-1 bg-white/15" />
                        <span className="shrink-0">or sign in with email</span>
                        <span className="h-px flex-1 bg-white/15" />
                    </div>
                </div>
            )}

            <form
                onSubmit={submit}
                className={isMidnightLayout ? 'space-y-5' : 'space-y-4'}
            >
                <div>
                    <InputLabel
                        htmlFor="email"
                        value={isMidnightLayout ? 'Email address' : 'Email'}
                    />

                    <div className="relative">
                        {isMidnightLayout && (
                            <Mail
                                aria-hidden="true"
                                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-white/55"
                            />
                        )}
                        <TextInput
                            id="email"
                            type="email"
                            name="email"
                            value={data.email}
                            placeholder={
                                isMidnightLayout ? 'you@company.com' : undefined
                            }
                            className={
                                isMidnightLayout
                                    ? 'h-11 rounded-lg border-[#414141] bg-[#2b2b2b] pr-3 pl-10 text-white placeholder:text-white/50 focus:border-[#4b88ff] focus:ring-2 focus:ring-[#4b88ff]'
                                    : 'mt-1 block w-full'
                            }
                            autoComplete="username"
                            isFocused={true}
                            onChange={(e) => setData('email', e.target.value)}
                            required
                        />
                    </div>

                    <InputError message={errors.email} />
                </div>

                <div>
                    <div className="mb-1.5 flex items-center justify-between">
                        <InputLabel
                            htmlFor="password"
                            value="Password"
                            className={
                                isMidnightLayout ? 'mb-0 text-white' : 'mb-0'
                            }
                        />
                        {canResetPassword && (
                            <Link
                                href="/forgot-password"
                                className={`text-xs font-medium text-primary hover:text-primary/80 focus:underline focus:outline-none ${isMidnightLayout ? 'text-[#a5a2ff] hover:text-[#c3bfff]' : ''}`}
                            >
                                Forgot password?
                            </Link>
                        )}
                    </div>

                    <div className="relative">
                        {isMidnightLayout && (
                            <KeyRound
                                aria-hidden="true"
                                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-white/55"
                            />
                        )}
                        <TextInput
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            value={data.password}
                            placeholder={
                                isMidnightLayout ? '••••••••' : undefined
                            }
                            className={
                                isMidnightLayout
                                    ? 'h-11 rounded-lg border-[#414141] bg-[#2b2b2b] pr-10 pl-10 text-white placeholder:text-white/50 focus:border-[#4b88ff] focus:ring-2 focus:ring-[#4b88ff]'
                                    : 'mt-1 block w-full'
                            }
                            autoComplete="current-password"
                            onChange={(e) =>
                                setData('password', e.target.value)
                            }
                            required
                        />
                        {isMidnightLayout && (
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={
                                    showPassword
                                        ? 'Hide password'
                                        : 'Show password'
                                }
                                className="absolute top-1/2 right-3 flex -translate-y-1/2 items-center text-white/55 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4b88ff]"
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
                        )}
                    </div>

                    <InputError message={errors.password} />
                </div>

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
