import { useRef, type KeyboardEvent } from 'react';
import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    Mail,
    Phone,
} from 'lucide-react';
import { getWebsiteSectionThemeStyles } from '../lib/website-section-themes';
import WebsiteLayout from './WebsiteLayout';
import type {
    PublicWebsiteData,
    WebsiteSection,
    WebsiteSectionAnimation,
    WebsiteSectionGroup,
    WebsiteSectionLayout,
    WebsiteSectionTransition,
} from '../types/website';

interface PageProps {
    website: PublicWebsiteData;
}

type RenderableSectionGroup = Omit<WebsiteSectionGroup, 'heading'> & {
    heading?: string | null;
};

interface SectionGroupRendererProps {
    group: RenderableSectionGroup;
    groupIndex: number;
}

const SECTION_ANIMATION_CLASSES = {
    none: '',
    fade: 'website-section-motion-fade',
    rise: 'website-section-motion-rise',
    zoom: 'website-section-motion-zoom',
} satisfies Record<WebsiteSectionAnimation, string>;

const SECTION_TRANSITION_CLASSES = {
    fast: 'duration-150',
    normal: 'duration-300',
    slow: 'duration-500',
} satisfies Record<WebsiteSectionTransition, string>;

const SECTION_ANIMATION_DURATIONS = {
    fast: '250ms',
    normal: '450ms',
    slow: '700ms',
} satisfies Record<WebsiteSectionTransition, string>;

function SectionGroupRenderer({
    group,
    groupIndex,
}: SectionGroupRendererProps) {
    const carouselRef = useRef<HTMLDivElement>(null);
    const layout: WebsiteSectionLayout = group.layout ?? 'cards';
    const animation = group.animation ?? 'none';
    const transition = group.transition ?? 'normal';
    const themeStyles = getWebsiteSectionThemeStyles(group.theme);
    const headingId = `website-section-group-${groupIndex}-heading`;
    const scrollCarousel = (direction: -1 | 1): void => {
        const carousel = carouselRef.current;

        if (!carousel) {
            return;
        }

        carousel.scrollBy({
            left: direction * carousel.clientWidth * 0.8,
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)')
                .matches
                ? 'auto'
                : 'smooth',
        });
    };
    const handleCarouselKeyDown = (
        event: KeyboardEvent<HTMLDivElement>,
    ): void => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            scrollCarousel(event.key === 'ArrowLeft' ? -1 : 1);
        }
    };
    const sectionListClassName =
        layout === 'carousel'
            ? 'grid grid-flow-col auto-cols-[minmax(17rem,86%)] gap-4 overflow-x-auto overscroll-x-contain pb-3 snap-x snap-mandatory sm:auto-cols-[minmax(20rem,70%)] lg:auto-cols-[minmax(22rem,52%)]'
            : layout === 'list'
              ? 'space-y-3'
              : 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3';

    const renderSection = (section: WebsiteSection, index: number) => {
        const isList = layout === 'list';
        const animationClass = SECTION_ANIMATION_CLASSES[animation];
        const transitionClass = SECTION_TRANSITION_CLASSES[transition];

        return (
            <article
                key={`${index}-${section.title}`}
                role={layout === 'carousel' ? 'group' : undefined}
                aria-roledescription={
                    layout === 'carousel' ? 'slide' : undefined
                }
                aria-label={
                    layout === 'carousel'
                        ? `${index + 1} of ${group.sections.length}`
                        : undefined
                }
                className={`group overflow-hidden border border-border bg-card ${isList ? 'flex flex-col rounded-xl sm:flex-row' : 'rounded-[1.5rem] shadow-xs'} transition-[transform,box-shadow,background-color] ${transitionClass} snap-start ease-out hover:-translate-y-1 hover:shadow-lg motion-reduce:transition-none ${animationClass}`}
                style={
                    animation === 'none'
                        ? undefined
                        : {
                              animationDuration:
                                  SECTION_ANIMATION_DURATIONS[transition],
                              animationDelay: `${Math.min(index * 80, 400)}ms`,
                          }
                }
            >
                {section.image_url && (
                    <img
                        src={section.image_url}
                        alt={section.image_alt ?? ''}
                        loading="lazy"
                        className={
                            isList
                                ? 'aspect-[16/10] w-full object-cover sm:aspect-auto sm:h-auto sm:w-48'
                                : 'aspect-[16/10] w-full object-cover'
                        }
                    />
                )}
                <div
                    className={`min-w-0 ${isList ? 'flex flex-1 items-start gap-4 p-5 sm:p-6' : 'p-7 sm:p-8'}`}
                >
                    <span
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-sm font-bold ${isList ? '' : 'mb-7'} ${themeStyles.badge}`}
                    >
                        {String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                        <h3 className="text-xl font-semibold tracking-[-0.04em] text-card-foreground">
                            {section.title}
                        </h3>
                        <p className="mt-3 text-sm leading-6 whitespace-pre-line text-muted-foreground">
                            {section.body}
                        </p>
                    </div>
                </div>
            </article>
        );
    };

    return (
        <section
            aria-labelledby={group.heading ? headingId : undefined}
            aria-label={
                group.heading ? undefined : `Content group ${groupIndex + 1}`
            }
            className={`border-y ${themeStyles.section}`}
        >
            <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
                <div className="mb-10 flex items-center justify-between gap-4">
                    {group.heading && (
                        <h2
                            id={headingId}
                            className="text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl"
                        >
                            {group.heading}
                        </h2>
                    )}
                    {layout === 'carousel' && group.sections.length > 1 && (
                        <div className="ml-auto flex shrink-0 gap-2">
                            <button
                                type="button"
                                onClick={() => scrollCarousel(-1)}
                                aria-label={`Scroll ${group.heading || 'sections'} left`}
                                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => scrollCarousel(1)}
                                aria-label={`Scroll ${group.heading || 'sections'} right`}
                                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                            >
                                <ChevronRight className="h-4 w-4" />
                            </button>
                        </div>
                    )}
                </div>
                <div
                    ref={layout === 'carousel' ? carouselRef : undefined}
                    role={layout === 'carousel' ? 'region' : undefined}
                    aria-label={
                        layout === 'carousel'
                            ? `${group.heading || 'Sections'} carousel`
                            : undefined
                    }
                    aria-roledescription={
                        layout === 'carousel' ? 'carousel' : undefined
                    }
                    tabIndex={layout === 'carousel' ? 0 : undefined}
                    onKeyDown={
                        layout === 'carousel'
                            ? handleCarouselKeyDown
                            : undefined
                    }
                    className={sectionListClassName}
                >
                    {group.sections.map(renderSection)}
                </div>
            </div>
        </section>
    );
}

export default function Page({ website }: PageProps) {
    const { page } = website;
    const sectionGroups = [
        {
            heading: page.sections_heading,
            theme: page.sections_theme,
            layout: page.sections_layout,
            animation: page.sections_animation,
            transition: page.sections_transition,
            sections: page.sections ?? [],
        },
        ...(page.additional_section_groups ?? []),
    ];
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
                        <SectionGroupRenderer
                            key={`section-group-${groupIndex}`}
                            group={group}
                            groupIndex={groupIndex}
                        />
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
