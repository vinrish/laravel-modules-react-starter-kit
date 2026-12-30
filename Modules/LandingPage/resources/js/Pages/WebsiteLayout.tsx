import { useState, type ReactNode } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, GraduationCap, Menu, X } from 'lucide-react';
import { useAppearance } from '@/hooks/use-appearance';
import type { SharedData } from '@/types';
import type { PublicWebsiteData } from '../types/website';

interface WebsiteLayoutProps {
    children: ReactNode;
    website: PublicWebsiteData;
}

export default function WebsiteLayout({
    children,
    website,
}: WebsiteLayoutProps) {
    const [menuOpen, setMenuOpen] = useState(false);
    const { auth } = usePage<SharedData>().props;
    const { url } = usePage();
    useAppearance();

    const dashboardHref = auth.user
        ? auth.user.roles?.includes('admin')
            ? '/admin/dashboard'
            : '/users'
        : '/login';
    const contactPage = website.pages.find((page) => page.slug === 'contact');
    const currentPath = url.split('?')[0];

    return (
        <div className="min-h-screen bg-background font-sans text-foreground antialiased">
            <Head title={`${website.page.title} · ${website.site_name}`} />
            <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-xl">
                <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-5 px-5 sm:px-8 lg:px-10">
                    <Link
                        href="/"
                        className="group flex min-w-0 items-center gap-3"
                        aria-label={`${website.site_name} home`}
                    >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm transition-transform group-hover:-rotate-3">
                            <GraduationCap
                                className="h-6 w-6"
                                strokeWidth={1.8}
                            />
                        </span>
                        <span className="flex min-w-0 flex-col">
                            <span className="truncate text-[15px] font-bold tracking-[-0.04em]">
                                {website.site_name}
                            </span>
                            <span className="hidden truncate text-[10px] font-semibold tracking-[0.13em] text-muted-foreground uppercase sm:block">
                                {website.site_tagline}
                            </span>
                        </span>
                    </Link>

                    <nav
                        className="hidden items-center gap-7 md:flex"
                        aria-label="Main navigation"
                    >
                        {website.navigation.map((item) => (
                            <Link
                                key={item.slug}
                                href={item.url}
                                className={`text-sm font-medium transition-colors ${currentPath === item.url ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                                aria-current={
                                    currentPath === item.url
                                        ? 'page'
                                        : undefined
                                }
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>

                    <div className="hidden items-center gap-5 md:flex">
                        <Link
                            href={dashboardHref}
                            className="text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
                        >
                            {auth.user ? 'Dashboard' : 'Log in'}
                        </Link>
                        {contactPage && (
                            <Link
                                href={contactPage.url}
                                className="group inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                            >
                                {contactPage.label}
                                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                            </Link>
                        )}
                    </div>

                    <button
                        type="button"
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border text-foreground md:hidden"
                        aria-label={
                            menuOpen
                                ? 'Close navigation menu'
                                : 'Open navigation menu'
                        }
                        aria-expanded={menuOpen}
                        aria-controls="public-mobile-navigation"
                        onClick={() => setMenuOpen(!menuOpen)}
                    >
                        {menuOpen ? (
                            <X className="h-5 w-5" />
                        ) : (
                            <Menu className="h-5 w-5" />
                        )}
                    </button>
                </div>

                {menuOpen && (
                    <nav
                        id="public-mobile-navigation"
                        className="border-t border-border bg-background px-5 py-4 md:hidden"
                        aria-label="Mobile navigation"
                    >
                        <div className="mx-auto flex max-w-7xl flex-col gap-1">
                            {website.navigation.map((item) => (
                                <Link
                                    key={item.slug}
                                    href={item.url}
                                    className="rounded-xl px-3 py-3 text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground"
                                    onClick={() => setMenuOpen(false)}
                                >
                                    {item.label}
                                </Link>
                            ))}
                            <div className="mt-2 flex gap-3 border-t border-border pt-4">
                                <Link
                                    href={dashboardHref}
                                    className="flex-1 rounded-full border border-border px-4 py-3 text-center text-sm font-semibold text-foreground"
                                >
                                    {auth.user ? 'Dashboard' : 'Log in'}
                                </Link>
                                {contactPage && (
                                    <Link
                                        href={contactPage.url}
                                        className="flex-1 rounded-full bg-primary px-4 py-3 text-center text-sm font-semibold text-primary-foreground"
                                    >
                                        {contactPage.label}
                                    </Link>
                                )}
                            </div>
                        </div>
                    </nav>
                )}
            </header>

            <main>{children}</main>

            <footer className="bg-primary text-primary-foreground">
                <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr] md:py-16 lg:px-10">
                    <div className="max-w-sm">
                        <Link
                            href="/public"
                            className="inline-flex items-center gap-3"
                        >
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-foreground text-primary">
                                <GraduationCap className="h-5 w-5" />
                            </span>
                            <span className="text-lg font-bold tracking-[-0.04em]">
                                {website.site_name}
                            </span>
                        </Link>
                        <p className="mt-5 text-sm leading-6 opacity-70">
                            {website.site_tagline}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs font-bold tracking-[0.16em] uppercase opacity-70">
                            Explore
                        </p>
                        <div className="mt-5 flex flex-col gap-3 text-sm opacity-75">
                            {website.navigation.map((item) => (
                                <Link
                                    key={item.slug}
                                    href={item.url}
                                    className="w-fit transition-opacity hover:opacity-100"
                                >
                                    {item.label}
                                </Link>
                            ))}
                        </div>
                    </div>
                    <div>
                        <p className="text-xs font-bold tracking-[0.16em] uppercase opacity-70">
                            Contact
                        </p>
                        <div className="mt-5 flex flex-col gap-3 text-sm opacity-75">
                            {website.contact_email && (
                                <a
                                    href={`mailto:${website.contact_email}`}
                                    className="w-fit transition-opacity hover:opacity-100"
                                >
                                    {website.contact_email}
                                </a>
                            )}
                            {website.contact_phone && (
                                <a
                                    href={`tel:${website.contact_phone.replace(/[^+\d]/g, '')}`}
                                    className="w-fit transition-opacity hover:opacity-100"
                                >
                                    {website.contact_phone}
                                </a>
                            )}
                        </div>
                    </div>
                </div>
                <div className="border-t border-primary-foreground/15">
                    <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 text-xs opacity-60 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
                        <span>
                            © {new Date().getFullYear()} {website.site_name}
                        </span>
                        <span>{website.site_tagline}</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}
