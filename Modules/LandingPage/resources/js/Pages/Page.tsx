import { Link } from '@inertiajs/react';
import { ArrowRight, Mail, Phone } from 'lucide-react';
import { getWebsiteSectionThemeStyles } from '../lib/website-section-themes';
import WebsiteLayout from './WebsiteLayout';
import type { PublicWebsiteData } from '../types/website';

interface PageProps {
    website: PublicWebsiteData;
}

export default function Page({ website }: PageProps) {
    const { page } = website;
    const sectionGroups = [
        {
            heading: page.sections_heading,
            theme: page.sections_theme,
            sections: page.sections ?? [],
        },
        ...(page.additional_section_groups ?? []),
    ].map((group) => ({
        ...group,
        themeStyles: getWebsiteSectionThemeStyles(group.theme),
    }));
    const bodyParagraphs = (page.body ?? '')
        .split(/\n{2,}/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean);

    return (
        <WebsiteLayout website={website}>
            <section className="relative isolate overflow-hidden bg-primary text-primary-foreground">
                <div className="absolute -top-40 -right-32 -z-10 h-[28rem] w-[28rem] rounded-full border-[70px] border-primary-foreground/10" />
                <div
                    className={`mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10 lg:py-28 ${page.image_url ? 'grid items-center gap-12 lg:grid-cols-2 lg:gap-16' : ''}`}
                >
                    <div>
                        {page.eyebrow && (
                            <p className="inline-flex rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-4 py-2 text-xs font-bold tracking-[0.14em] uppercase">
                                {page.eyebrow}
                            </p>
                        )}
                        <h1 className="mt-6 max-w-4xl text-4xl leading-[1.04] font-semibold tracking-[-0.06em] sm:text-6xl lg:text-7xl">
                            {page.title}
                        </h1>
                        <p className="mt-6 max-w-2xl text-lg leading-8 whitespace-pre-line opacity-75 sm:text-xl">
                            {page.description}
                        </p>
                        {page.cta_label && (
                            <Link
                                href={page.cta_url}
                                className="group mt-8 inline-flex min-h-14 items-center gap-3 rounded-full bg-primary-foreground px-6 py-4 text-sm font-bold text-primary transition-colors hover:bg-primary-foreground/90"
                            >
                                {page.cta_label}
                                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                            </Link>
                        )}
                    </div>
                    {page.image_url && (
                        <div className="overflow-hidden rounded-[2rem] border border-primary-foreground/20 bg-primary-foreground/10 p-2 shadow-2xl">
                            <img
                                src={page.image_url}
                                alt={page.image_alt ?? ''}
                                className="aspect-[4/3] w-full rounded-[1.5rem] object-cover"
                            />
                        </div>
                    )}
                </div>
            </section>

            {bodyParagraphs.length > 0 && (
                <section className="mx-auto max-w-4xl px-5 py-14 sm:px-8 sm:py-20 lg:px-10">
                    {page.body_heading && (
                        <h2 className="mb-6 text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">
                            {page.body_heading}
                        </h2>
                    )}
                    <div className="space-y-5 text-lg leading-8 text-muted-foreground">
                        {bodyParagraphs.map((paragraph, index) => (
                            <p key={`${index}-${paragraph}`}>{paragraph}</p>
                        ))}
                    </div>
                </section>
            )}

            {sectionGroups.map(
                (group, groupIndex) =>
                    group.sections.length > 0 && (
                        <section
                            key={`section-group-${groupIndex}`}
                            className={`border-y ${group.themeStyles.section}`}
                        >
                            <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
                                {group.heading && (
                                    <h2 className="mb-10 text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">
                                        {group.heading}
                                    </h2>
                                )}
                                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                    {group.sections.map((section, index) => (
                                        <article
                                            key={`${index}-${section.title}`}
                                            className="overflow-hidden rounded-[1.5rem] border border-border bg-card shadow-xs"
                                        >
                                            {section.image_url && (
                                                <img
                                                    src={section.image_url}
                                                    alt={
                                                        section.image_alt ?? ''
                                                    }
                                                    loading="lazy"
                                                    className="aspect-[16/10] w-full object-cover"
                                                />
                                            )}
                                            <div className="p-7 sm:p-8">
                                                <span
                                                    className={`flex h-12 w-12 items-center justify-center rounded-2xl text-sm font-bold ${group.themeStyles.badge}`}
                                                >
                                                    {String(index + 1).padStart(
                                                        2,
                                                        '0',
                                                    )}
                                                </span>
                                                <h2 className="mt-7 text-xl font-semibold tracking-[-0.04em] text-card-foreground">
                                                    {section.title}
                                                </h2>
                                                <p className="mt-3 text-sm leading-6 whitespace-pre-line text-muted-foreground">
                                                    {section.body}
                                                </p>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            </div>
                        </section>
                    ),
            )}

            {page.slug === 'contact' &&
                (website.contact_email || website.contact_phone) && (
                    <section className="mx-auto grid max-w-7xl gap-4 px-5 py-16 sm:grid-cols-2 sm:px-8 lg:px-10">
                        {website.contact_email && (
                            <a
                                href={`mailto:${website.contact_email}`}
                                className="group rounded-[1.5rem] border border-border bg-card p-7 transition-all hover:-translate-y-1 hover:shadow-lg"
                            >
                                <Mail className="h-6 w-6 text-primary" />
                                <p className="mt-6 text-xs font-bold tracking-[0.14em] text-muted-foreground uppercase">
                                    Email
                                </p>
                                <p className="mt-2 text-lg font-semibold break-all text-card-foreground">
                                    {website.contact_email}
                                </p>
                            </a>
                        )}
                        {website.contact_phone && (
                            <a
                                href={`tel:${website.contact_phone.replace(/[^+\d]/g, '')}`}
                                className="group rounded-[1.5rem] border border-border bg-card p-7 transition-all hover:-translate-y-1 hover:shadow-lg"
                            >
                                <Phone className="h-6 w-6 text-primary" />
                                <p className="mt-6 text-xs font-bold tracking-[0.14em] text-muted-foreground uppercase">
                                    Phone
                                </p>
                                <p className="mt-2 text-lg font-semibold text-card-foreground">
                                    {website.contact_phone}
                                </p>
                            </a>
                        )}
                    </section>
                )}
        </WebsiteLayout>
    );
}
