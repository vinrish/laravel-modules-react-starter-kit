import { Link, usePage } from '@inertiajs/react';
import type { PropsWithChildren, ReactNode } from 'react';
import { useAppearance } from '@/hooks/use-appearance';
import type { SharedData } from '@/types';

type AuthLayoutVariant =
    | 'centered'
    | 'split'
    | 'minimal'
    | 'split-editorial'
    | 'split-midnight';

export default function AuthLayout({
    title,
    description,
    children,
}: PropsWithChildren<{ title?: string; description?: ReactNode }>) {
    useAppearance();

    const { props } = usePage<SharedData>();
    const layout: AuthLayoutVariant = props.settings?.auth_layout ?? 'centered';
    const appName = props.name ?? 'Vtech Starter Kit';
    const brand = (inverse = false) => (
        <Link href="/" className="flex items-center gap-2 focus:outline-hidden">
            <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-xs ${inverse ? 'bg-white/15 text-white' : 'bg-primary text-primary-foreground'}`}
            >
                <span className="text-xl font-bold">
                    {appName.trim().charAt(0).toUpperCase() || 'V'}
                </span>
            </div>
            <span
                className={`text-xl font-bold tracking-tight ${inverse ? 'text-white' : 'text-foreground'}`}
            >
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

    if (layout === 'split-editorial') {
        return (
            <main className="min-h-screen bg-[#edf1f7] p-3 text-[#142039] selection:bg-[#637fb7] selection:text-white sm:p-6 lg:p-10">
                <div className="mx-auto grid min-h-[calc(100vh-1.5rem)] max-w-[1440px] overflow-hidden rounded-[1.75rem] bg-white shadow-[0_24px_70px_rgba(15,35,77,0.16)] sm:min-h-[calc(100vh-3rem)] lg:min-h-[calc(100vh-5rem)] lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
                    <aside className="relative flex min-h-[26rem] flex-col justify-between overflow-hidden bg-[#06183d] px-7 py-8 text-white sm:px-10 lg:min-h-0 lg:px-12 lg:py-10">
                        <div className="pointer-events-none absolute inset-0 [background-image:linear-gradient(rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:2rem_2rem] opacity-20" />
                        <div className="relative z-10">{brand(true)}</div>

                        <div className="relative z-10 max-w-xl space-y-6 py-12">
                            <ul className="space-y-3 text-sm leading-relaxed text-white/70 sm:text-base">
                                {[
                                    'Keep your people and day-to-day work connected.',
                                    'Bring important updates into one clear workspace.',
                                    'Give every team a secure place to get things done.',
                                ].map((feature, index) => (
                                    <li
                                        key={feature}
                                        className={`flex items-start gap-3 rounded-xl px-3 py-2 ${index === 1 ? 'border border-emerald-400/25 bg-white/5 text-white' : ''}`}
                                    >
                                        <span
                                            className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${index === 1 ? 'bg-emerald-400' : 'bg-white/50'}`}
                                        />
                                        {feature}
                                    </li>
                                ))}
                            </ul>
                            <div className="space-y-3 border-t border-white/10 pt-6">
                                <span className="block h-1 w-12 rounded-full bg-emerald-400" />
                                <h2 className="max-w-lg text-3xl leading-tight font-semibold tracking-tight sm:text-4xl xl:text-5xl">
                                    A better way to work,{' '}
                                    <span className="text-emerald-400">
                                        together.
                                    </span>
                                </h2>
                                <p className="max-w-lg text-sm leading-relaxed text-white/70 sm:text-base">
                                    Everything your team needs to move forward,
                                    thoughtfully brought together.
                                </p>
                            </div>
                        </div>

                        <p className="relative z-10 text-xs tracking-[0.2em] text-white/45 uppercase">
                            © {new Date().getFullYear()} {appName}
                        </p>
                    </aside>

                    <section className="flex min-h-[36rem] flex-col justify-center bg-white px-6 py-10 sm:px-12 lg:min-h-0 lg:px-14 xl:px-20">
                        <div className="mx-auto w-full max-w-md [--background:#ffffff] [--border:#dbe2ed] [--foreground:#17223a] [--input:#dbe2ed] [--muted-foreground:#71809a] [--primary-foreground:#ffffff] [--primary:#637fb7] [--ring:#637fb7]">
                            <div className="mb-8 flex items-center gap-3">
                                <span className="h-0.5 w-6 rounded-full bg-emerald-500" />
                                <span className="text-xs font-semibold tracking-[0.18em] text-[#62708a] uppercase">
                                    Secure workspace access
                                </span>
                            </div>
                            <div className="mb-8 text-left [&_div]:items-start [&_p]:text-left">
                                {pageHeading}
                            </div>
                            <div className="space-y-5">{children}</div>
                        </div>
                    </section>
                </div>
            </main>
        );
    }

    if (layout === 'split-midnight') {
        return (
            <main className="grid min-h-screen bg-[#070812] text-white selection:bg-[#bdb8ff] selection:text-[#151525] lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
                <aside className="relative hidden min-h-[29rem] flex-col justify-between overflow-hidden bg-[#101b48] px-7 py-8 text-white sm:px-10 lg:flex lg:min-h-screen lg:px-12 lg:py-10 xl:px-16">
                    <div className="pointer-events-none absolute top-12 -right-36 h-[28rem] w-[28rem] rounded-full border-[3rem] border-white/[0.045]" />
                    <div className="relative z-10">{brand(true)}</div>
                    <div className="relative z-10 max-w-2xl space-y-6 py-12">
                        <h2 className="text-3xl leading-tight font-bold tracking-tight sm:text-4xl xl:text-5xl">
                            Work that moves your business forward.
                        </h2>
                        <p className="max-w-xl text-sm leading-relaxed text-white/65 sm:text-base">
                            A connected workspace to help your people do their
                            best work, every day.
                        </p>
                        <ul className="space-y-4 pt-3 text-sm leading-relaxed text-white/75 sm:text-base">
                            {[
                                'Keep important work organized and visible.',
                                'Make everyday tasks simpler for your team.',
                                'Stay connected wherever the work happens.',
                            ].map((feature) => (
                                <li
                                    key={feature}
                                    className="flex items-start gap-3"
                                >
                                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-400/15 text-xs font-semibold text-blue-300">
                                        ✓
                                    </span>
                                    {feature}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <p className="relative z-10 text-xs tracking-[0.2em] text-white/35 uppercase">
                        © {new Date().getFullYear()} {appName}
                    </p>
                </aside>

                <section className="flex min-h-screen items-center justify-center bg-[#070812] px-5 py-10 sm:px-10">
                    <div className="relative w-full max-w-[26rem] overflow-hidden rounded-[1.125rem] border border-white/30 bg-[#191919] py-8 pr-6 pl-9 shadow-[0_24px_80px_rgba(0,0,0,0.45)] [--background:#1d1d1d] [--border:#3a3a3a] [--foreground:#f4f4f5] [--input:#3a3a3a] [--muted-foreground:#a1a1aa] [--primary-foreground:#151525] [--primary:#c3bfff] [--ring:#4b88ff] before:absolute before:inset-y-2 before:left-0 before:z-10 before:w-3 before:bg-[radial-gradient(circle_at_left,_#070812_7px,_transparent_7.5px)] before:bg-[length:16px_16px] before:bg-repeat-y before:content-[''] sm:py-10 sm:pr-8 sm:pl-9">
                        <div className="mb-7 text-center [&_h1]:text-white [&_p]:text-white/55">
                            {pageHeading}
                        </div>
                        <div className="space-y-5">{children}</div>
                        <div className="mt-7 border-t border-white/10 pt-5 text-center text-xs text-white/55">
                            © {new Date().getFullYear()} {appName} —{' '}
                            <span className="text-sky-400">
                                Privacy Policy · Terms of Service
                            </span>
                        </div>
                    </div>
                </section>
            </main>
        );
    }

    if (layout === 'split') {
        return (
            <div className="grid min-h-screen bg-background text-foreground transition-colors selection:bg-primary selection:text-primary-foreground lg:grid-cols-2">
                <aside className="relative hidden overflow-hidden bg-primary p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between xl:p-16">
                    <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full border border-primary-foreground/10" />
                    <div className="absolute right-8 bottom-12 h-72 w-72 rounded-full border border-primary-foreground/10" />
                    <div className="relative z-10 rounded-xl bg-primary-foreground/10 p-2 text-primary-foreground [&_span]:text-primary-foreground">
                        {brand()}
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
                            {brand()}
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
                        {brand()}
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
                    {brand()}
                    {pageHeading}
                </div>

                <div className="rounded-xl border border-border bg-card p-6 shadow-xs sm:p-8">
                    {children}
                </div>
            </div>
        </div>
    );
}
