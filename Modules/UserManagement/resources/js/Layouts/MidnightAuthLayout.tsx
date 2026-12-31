import { Link } from '@inertiajs/react';
import type { PropsWithChildren, ReactNode } from 'react';

interface MidnightAuthLayoutProps {
    appName: string;
    pageHeading: ReactNode;
}

export default function MidnightAuthLayout({
    appName,
    pageHeading,
    children,
}: PropsWithChildren<MidnightAuthLayoutProps>) {
    return (
        <main className="grid min-h-screen bg-[#070812] text-white selection:bg-[#bdb8ff] selection:text-[#151525] lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
            <aside className="relative hidden min-h-[29rem] flex-col justify-between overflow-hidden bg-[#101b48] px-7 py-8 text-white sm:px-10 lg:flex lg:min-h-screen lg:px-12 lg:py-10 xl:px-16">
                <div className="pointer-events-none absolute top-12 -right-36 h-[28rem] w-[28rem] rounded-full border-[3rem] border-white/[0.045]" />
                <div className="relative z-10">
                    <Link
                        href="/"
                        className="flex items-center gap-2 focus:outline-hidden"
                    >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-white shadow-xs">
                            <span className="text-xl font-bold">
                                {appName.trim().charAt(0).toUpperCase() || 'V'}
                            </span>
                        </div>
                        <span className="text-xl font-bold tracking-tight text-white">
                            {appName}
                        </span>
                    </Link>
                </div>
                <div className="relative z-10 max-w-2xl space-y-6 py-12">
                    <h2 className="text-3xl leading-tight font-bold tracking-tight sm:text-4xl xl:text-5xl">
                        Work that moves your business forward.
                    </h2>
                    <p className="max-w-xl text-sm leading-relaxed text-white/65 sm:text-base">
                        A connected workspace to help your people do their best
                        work, every day.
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
