import { ArrowLeft, KeyRound, ShieldCheck } from 'lucide-react';
import { Head, Link } from '@inertiajs/react';
import AuthLayout from '../Layouts/AuthLayout';
import { login } from '@/routes';
import { challenge } from '@/routes/two-factor/preview';

export default function TwoFactorRecovery() {
    return (
        <AuthLayout
            title="Use a recovery code"
            description="Use one of your saved codes to regain access to your account."
        >
            <Head title="Recovery code preview" />

            <div className="space-y-6">
                <div className="flex justify-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                        <KeyRound className="h-7 w-7" />
                    </div>
                </div>

                <div className="space-y-2 text-center">
                    <h2 className="text-lg font-semibold text-foreground">
                        Enter a recovery code
                    </h2>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                        Recovery codes are intended for one-time use when your
                        authenticator is unavailable.
                    </p>
                </div>

                <label
                    htmlFor="recovery-code-preview"
                    className="block space-y-2 text-sm font-medium text-foreground"
                >
                    Recovery code
                    <input
                        id="recovery-code-preview"
                        type="text"
                        placeholder="XXXX-XXXX-XXXX"
                        disabled
                        className="w-full rounded-lg border border-input bg-background px-3 py-3 font-mono text-sm tracking-wider text-foreground placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-70"
                    />
                </label>

                <div className="space-y-3">
                    <button
                        type="button"
                        disabled
                        className="w-full rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground opacity-60"
                    >
                        Verify recovery code
                    </button>
                    <p className="flex items-center justify-center gap-2 rounded-lg border border-amber-300/70 bg-amber-50/70 px-3 py-2.5 text-center text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100">
                        <ShieldCheck className="h-4 w-4 shrink-0" />
                        Preview only — recovery codes are not configured.
                    </p>
                </div>

                <div className="flex flex-col items-center gap-4 text-sm">
                    <Link
                        href={challenge.url()}
                        className="font-medium text-primary hover:underline"
                    >
                        Return to authenticator code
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
