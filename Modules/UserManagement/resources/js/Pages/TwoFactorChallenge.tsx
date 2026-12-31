import { ArrowLeft, Fingerprint, KeyRound, ShieldCheck } from 'lucide-react';
import { Head, Link } from '@inertiajs/react';
import AuthLayout from '../Layouts/AuthLayout';
import { login } from '@/routes';
import { recovery } from '@/routes/two-factor/preview';

export default function TwoFactorChallenge() {
    return (
        <AuthLayout
            title="Two-step verification"
            description="One more step to keep your account protected."
        >
            <Head title="Two-step verification preview" />

            <div className="space-y-6">
                <div className="flex justify-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                        <Fingerprint className="h-7 w-7" />
                    </div>
                </div>

                <div className="space-y-2 text-center">
                    <h2 className="text-lg font-semibold text-foreground">
                        Check your authenticator app
                    </h2>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                        Enter the 6-digit code from your authenticator app to
                        continue.
                    </p>
                </div>

                <div
                    aria-label="Six-digit verification code preview"
                    className="flex justify-center gap-2"
                >
                    {Array.from({ length: 6 }, (_, index) => (
                        <div
                            key={index}
                            className="flex h-12 w-10 items-center justify-center rounded-lg border border-input bg-background text-xl font-semibold text-muted-foreground sm:h-14 sm:w-12"
                        >
                            ·
                        </div>
                    ))}
                </div>

                <div className="space-y-3">
                    <button
                        type="button"
                        disabled
                        className="w-full rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground opacity-60"
                    >
                        Verify code
                    </button>
                    <p className="flex items-center justify-center gap-2 rounded-lg border border-amber-300/70 bg-amber-50/70 px-3 py-2.5 text-center text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100">
                        <ShieldCheck className="h-4 w-4 shrink-0" />
                        Preview only — verification is not configured.
                    </p>
                </div>

                <div className="flex flex-col items-center gap-4 text-sm">
                    <Link
                        href={recovery.url()}
                        className="inline-flex items-center gap-2 font-medium text-primary hover:underline"
                    >
                        <KeyRound className="h-4 w-4" />
                        Use a recovery code instead
                    </Link>
                    <Link
                        href={login()}
                        className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to sign in
                    </Link>
                </div>
            </div>
        </AuthLayout>
    );
}
