import { Link } from '@inertiajs/react';
import type { PropsWithChildren, ReactNode } from 'react';
import { useAppearance } from '@/hooks/use-appearance';

export default function AuthLayout({
    title,
    description,
    children,
}: PropsWithChildren<{ title?: string; description?: ReactNode }>) {
    useAppearance();

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-background p-6 text-foreground transition-colors selection:bg-primary selection:text-primary-foreground lg:p-8">
            <div className="w-full max-w-md">
                <div className="mb-6 flex flex-col items-center">
                    <Link
                        href="/"
                        className="mb-2 flex items-center gap-2 focus:outline-hidden"
                    >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
                            <span className="text-xl font-bold">V</span>
                        </div>
                        <span className="text-xl font-bold tracking-tight">
                            Vtech Starter Kit
                        </span>
                    </Link>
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

                <div className="rounded-xl border border-border bg-card p-6 shadow-xs sm:p-8">
                    {children}
                </div>
            </div>
        </div>
    );
}
