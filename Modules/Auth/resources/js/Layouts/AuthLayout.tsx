import { Link, usePage } from '@inertiajs/react';
import type { PropsWithChildren, ReactNode } from 'react';
import { useAppearance } from '@/hooks/use-appearance';
import type { SharedData } from '@/types';

type AuthLayoutVariant = 'centered' | 'split' | 'minimal';

export default function AuthLayout({
    title,
    description,
    children,
}: PropsWithChildren<{ title?: string; description?: ReactNode }>) {
    useAppearance();

    const { props } = usePage<SharedData>();
    const layout: AuthLayoutVariant = props.settings?.auth_layout ?? 'centered';
    const appName = props.name ?? 'Vtech Starter Kit';
    const brand = (
        <Link href="/" className="flex items-center gap-2 focus:outline-hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
                <span className="text-xl font-bold">V</span>
            </div>
            <span className="text-xl font-bold tracking-tight text-foreground">
                {appName}
            </span>
        </Link>
    );
    const pageHeading = (
        <div className="flex flex-col items-center">
            {title && (
                <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
                    {title}
                </h1>
            )}
            {description && (
                <p className="mt-1 text-center text-sm text-muted-foreground">
                    {description}
                </p>
            )}
        </div>
    );

    if (layout === 'split') {
        return (
            <div className="grid min-h-screen bg-background text-foreground transition-colors selection:bg-primary selection:text-primary-foreground lg:grid-cols-2">
                <aside className="relative hidden overflow-hidden bg-primary p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between xl:p-16">
                    <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full border border-primary-foreground/10" />
                    <div className="absolute right-8 bottom-12 h-72 w-72 rounded-full border border-primary-foreground/10" />
                    <div className="relative z-10 rounded-xl bg-primary-foreground/10 p-2 text-primary-foreground [&_span]:text-primary-foreground">
                        {brand}
                    </div>
                    <div className="relative z-10 max-w-xl space-y-6">
                        <p className="text-sm font-semibold tracking-[0.2em] text-primary-foreground/70 uppercase">
                            A better way to begin
                        </p>
                        <h2 className="text-4xl leading-tight font-semibold tracking-tight xl:text-5xl">
                            Your workspace, ready when you are.
                        </h2>
                        <p className="max-w-lg text-lg leading-relaxed text-primary-foreground/75">
                            Sign in to pick up where your day left off, with
                            everything you need in one thoughtful place.
                        </p>
                        <div className="flex items-center gap-3 pt-4 text-sm text-primary-foreground/80">
                            <span className="h-2 w-2 rounded-full bg-primary-foreground" />
                            Secure access to your account
                        </div>
                    </div>
                    <p className="relative z-10 text-sm text-primary-foreground/60">
                        © {new Date().getFullYear()} {appName}
                    </p>
                </aside>

                <main className="flex min-h-screen flex-col justify-center p-6 sm:p-10 lg:p-12">
                    <div className="mx-auto w-full max-w-md">
                        <div className="mb-8 flex justify-center lg:hidden">
                            {brand}
                        </div>
                        <div className="mb-6 flex flex-col items-center text-center">
                            {pageHeading}
                        </div>
                        <div className="rounded-2xl border border-border bg-card p-6 shadow-xl shadow-foreground/5 sm:p-8">
                            {children}
                        </div>
                    </div>
                </main>
            </div>
        );
    }

    if (layout === 'minimal') {
        return (
            <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background p-6 text-foreground transition-colors selection:bg-primary selection:text-primary-foreground sm:p-10">
                <div className="absolute -top-24 -right-20 h-80 w-80 rounded-full bg-primary/5 blur-3xl" />
                <div className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-primary/5 blur-3xl" />
                <div className="relative z-10 w-full max-w-md">
                    <div className="mb-8 flex flex-col items-center gap-5">
                        {brand}
                        {pageHeading}
                    </div>
                    <div className="space-y-5">{children}</div>
                </div>
            </main>
        );
    }

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-background p-6 text-foreground transition-colors selection:bg-primary selection:text-primary-foreground lg:p-8">
            <div className="w-full max-w-md">
                <div className="mb-6 flex flex-col items-center">
                    {brand}
                    {pageHeading}
                </div>

                <div className="rounded-xl border border-border bg-card p-6 shadow-xs sm:p-8">
                    {children}
                </div>
            </div>
        </div>
    );
}
