import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type KeyboardEvent,
} from 'react';
import { Link } from '@inertiajs/react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import { motion, MotionConfig, useReducedMotion } from 'motion/react';
import {
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    Mail,
    Pause,
    Phone,
    Play,
    Check,
} from 'lucide-react';
import { getWebsiteSectionThemeStyles } from '../lib/website-section-themes';
import WebsiteLayout from './WebsiteLayout';
import type {
    PublicWebsiteData,
    WebsiteSection,
    WebsiteSectionComponentLibrary,
    WebsiteSectionExitAnimation,
    WebsiteSectionHoverEffect,
    WebsiteSectionListScrollEffect,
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

const SECTION_TRANSITION_CLASSES = {
    fast: 'duration-150',
    normal: 'duration-300',
    slow: 'duration-500',
} satisfies Record<WebsiteSectionTransition, string>;

const SECTION_HOVER_EFFECT_CLASSES = {
    none: '',
    lift: 'hover:-translate-y-1 hover:shadow-lg',
    scale: 'hover:scale-[1.02] hover:shadow-lg',
    glow: 'hover:shadow-lg hover:shadow-primary/20',
} satisfies Record<WebsiteSectionHoverEffect, string>;

function SectionGroupRenderer({
    group,
    groupIndex,
}: SectionGroupRendererProps) {
    const carouselRef = useRef<HTMLDivElement>(null);
    const sectionListRef = useRef<HTMLDivElement>(null);
    const timelineProgressRef = useRef<HTMLSpanElement>(null);
    const [isCarouselHovered, setIsCarouselHovered] = useState(false);
    const [isCarouselFocused, setIsCarouselFocused] = useState(false);
    const [isCarouselPaused, setIsCarouselPaused] = useState(false);
    const [hasCarouselOverflow, setHasCarouselOverflow] = useState(false);
    const [activeListIndex, setActiveListIndex] = useState(0);
    const [activeTimelineIndex, setActiveTimelineIndex] = useState(-1);
    const [sectionsOutsideViewport, setSectionsOutsideViewport] = useState<
        Set<number>
    >(() => new Set());
    const layout: WebsiteSectionLayout = group.layout ?? 'cards';
    const animation = group.animation ?? 'none';
    const exitAnimation: WebsiteSectionExitAnimation =
        group.exit_animation ?? 'none';
    const transition = group.transition ?? 'normal';
    const componentLibrary: WebsiteSectionComponentLibrary =
        group.component_library ?? 'built-in';
    const hoverEffect: WebsiteSectionHoverEffect = group.hover_effect ?? 'lift';
    const listScrollEffect: WebsiteSectionListScrollEffect =
        group.list_scroll_effect ?? 'none';
    const timelineDotStyle = group.timeline_dot_style ?? 'solid';
    const timelineAppearance = group.timeline_appearance ?? 'cards';
    const timelineLineColor =
        typeof group.timeline_line_color === 'string' &&
        /^#[\da-f]{6}$/i.test(group.timeline_line_color)
            ? group.timeline_line_color
            : '#94a3b8';
    const isTimeline = layout === 'timeline';
    const isMinimalTimeline = isTimeline && timelineAppearance === 'minimal';
    const isListTimeline = isTimeline && timelineAppearance === 'list';
    const isUnboxedTimeline = isMinimalTimeline || isListTimeline;
    const prefersReducedMotion = useReducedMotion();
    const shouldAnimate = animation !== 'none' && !prefersReducedMotion;
    const shouldAnimateExit = exitAnimation !== 'none' && !prefersReducedMotion;
    const isStackedList =
        layout === 'list' && listScrollEffect === 'stack-zoom';
    const themeStyles = getWebsiteSectionThemeStyles(group.theme);
    const headingId = `website-section-group-${groupIndex}-heading`;
    const scrollCarousel = useCallback(
        (direction: -1 | 1): void => {
            const carousel = carouselRef.current;

            const firstSlide = carousel?.querySelector<HTMLElement>(
                '[data-carousel-slide]',
            );

            if (!carousel || !firstSlide) {
                return;
            }

            const maximumScroll = carousel.scrollWidth - carousel.clientWidth;

            if (maximumScroll <= 1) {
                return;
            }

            const gap =
                Number.parseFloat(
                    window.getComputedStyle(carousel).columnGap,
                ) || 0;
            const step = firstSlide.getBoundingClientRect().width + gap;
            const currentPosition = carousel.scrollLeft;
            const scrollPosition =
                direction === 1
                    ? currentPosition >= maximumScroll - 1
                        ? 0
                        : Math.min(currentPosition + step, maximumScroll)
                    : currentPosition <= 1
                      ? maximumScroll
                      : Math.max(currentPosition - step, 0);

            carousel.scrollTo({
                left: scrollPosition,
                behavior: prefersReducedMotion ? 'auto' : 'smooth',
            });
        },
        [prefersReducedMotion],
    );

    const shouldAutoAdvance =
        layout === 'carousel' &&
        hasCarouselOverflow &&
        !prefersReducedMotion &&
        !isCarouselHovered &&
        !isCarouselFocused &&
        !isCarouselPaused;

    useEffect(() => {
        const carousel = carouselRef.current;

        if (layout !== 'carousel' || !carousel) {
            setHasCarouselOverflow(false);

            return;
        }

        const updateOverflow = (): void => {
            setHasCarouselOverflow(
                carousel.scrollWidth > carousel.clientWidth + 1,
            );
        };

        updateOverflow();

        const resizeObserver = new ResizeObserver(updateOverflow);
        resizeObserver.observe(carousel);

        return () => resizeObserver.disconnect();
    }, [group.sections.length, layout]);

    useEffect(() => {
        if (!shouldAutoAdvance) {
            return;
        }

        const interval = window.setInterval(() => {
            if (document.visibilityState === 'visible') {
                scrollCarousel(1);
            }
        }, 6000);

        return () => window.clearInterval(interval);
    }, [scrollCarousel, shouldAutoAdvance]);

    useEffect(() => {
        const list = sectionListRef.current;

        if (!isStackedList || prefersReducedMotion || !list) {
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                const visibleEntries = entries.filter(
                    (entry) => entry.isIntersecting,
                );

                if (visibleEntries.length === 0) {
                    return;
                }

                const viewportCenter = window.innerHeight / 2;
                const activeEntry = visibleEntries.reduce(
                    (closestEntry, entry) => {
                        const closestDistance = Math.abs(
                            closestEntry.boundingClientRect.top +
                                closestEntry.boundingClientRect.height / 2 -
                                viewportCenter,
                        );
                        const entryDistance = Math.abs(
                            entry.boundingClientRect.top +
                                entry.boundingClientRect.height / 2 -
                                viewportCenter,
                        );

                        return entryDistance < closestDistance
                            ? entry
                            : closestEntry;
                    },
                );
                const sectionIndex = Number(
                    (activeEntry.target as HTMLElement).dataset
                        .listSectionIndex,
                );

                if (Number.isInteger(sectionIndex)) {
                    setActiveListIndex(sectionIndex);
                }
            },
            { rootMargin: '-35% 0px -35% 0px' },
        );

        list.querySelectorAll<HTMLElement>('[data-list-section-index]').forEach(
            (section) => observer.observe(section),
        );

        return () => observer.disconnect();
    }, [group.sections.length, isStackedList, prefersReducedMotion]);

    useEffect(() => {
        const sectionList = sectionListRef.current;

        setSectionsOutsideViewport(new Set());

        if (!shouldAnimateExit || !sectionList) {
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                setSectionsOutsideViewport((currentIndexes) => {
                    const nextIndexes = new Set(currentIndexes);

                    entries.forEach((entry) => {
                        const sectionIndex = Number(
                            (entry.target as HTMLElement).dataset
                                .sectionItemIndex,
                        );

                        if (!Number.isInteger(sectionIndex)) {
                            return;
                        }

                        if (entry.isIntersecting) {
                            nextIndexes.delete(sectionIndex);
                        } else {
                            nextIndexes.add(sectionIndex);
                        }
                    });

                    return nextIndexes;
                });
            },
            { threshold: 0.15 },
        );

        sectionList
            .querySelectorAll<HTMLElement>('[data-section-item-index]')
            .forEach((section) => observer.observe(section));

        return () => observer.disconnect();
    }, [group.sections.length, shouldAnimateExit]);

    useEffect(() => {
        const timeline = sectionListRef.current;
        const progressLine = timelineProgressRef.current;

        if (!isTimeline || !timeline || !progressLine) {
            setActiveTimelineIndex(-1);

            return;
        }

        let frameId: number | null = null;

        const updateTimelineProgress = (): void => {
            const timelineBounds = timeline.getBoundingClientRect();
            const focusLine = window.innerHeight * 0.58;
            const progress = Math.max(
                0,
                Math.min(
                    1,
                    (focusLine - timelineBounds.top) /
                        Math.max(timelineBounds.height, 1),
                ),
            );

            progressLine.style.transform = `scaleY(${progress})`;

            const markers = timeline.querySelectorAll<HTMLElement>(
                '[data-timeline-marker]',
            );
            let currentIndex = -1;

            markers.forEach((marker, index) => {
                const markerCenter =
                    marker.getBoundingClientRect().top +
                    marker.offsetHeight / 2;

                if (markerCenter <= focusLine) {
                    currentIndex = index;
                }
            });

            setActiveTimelineIndex((previousIndex) =>
                previousIndex === currentIndex ? previousIndex : currentIndex,
            );
        };

        const scheduleProgressUpdate = (): void => {
            if (frameId !== null) {
                window.cancelAnimationFrame(frameId);
            }

            frameId = window.requestAnimationFrame(updateTimelineProgress);
        };

        scheduleProgressUpdate();
        window.addEventListener('scroll', scheduleProgressUpdate, {
            passive: true,
        });
        window.addEventListener('resize', scheduleProgressUpdate);

        const resizeObserver = new ResizeObserver(scheduleProgressUpdate);
        resizeObserver.observe(timeline);

        return () => {
            if (frameId !== null) {
                window.cancelAnimationFrame(frameId);
            }

            window.removeEventListener('scroll', scheduleProgressUpdate);
            window.removeEventListener('resize', scheduleProgressUpdate);
            resizeObserver.disconnect();
        };
    }, [group.sections.length, isTimeline]);

    const handleCarouselKeyDown = (
        event: KeyboardEvent<HTMLDivElement>,
    ): void => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            scrollCarousel(event.key === 'ArrowLeft' ? -1 : 1);
        }
    };
    const sectionCount = group.sections.length;
    const carouselSlideClassName =
        sectionCount === 1
            ? 'basis-full'
            : sectionCount === 2
              ? 'basis-full sm:basis-[calc((100%_-_1rem)/2)]'
              : 'basis-full sm:basis-[calc((100%_-_1rem)/2)] lg:basis-[calc((100%_-_2rem)/3)]';
    const sectionListClassName = isTimeline
        ? timelineAppearance === 'alternating'
            ? 'relative mx-auto flex w-full max-w-6xl flex-col gap-y-6'
            : isListTimeline
              ? 'relative mx-auto flex w-full max-w-4xl flex-col'
              : 'relative mx-auto flex w-full max-w-5xl flex-col gap-y-6'
        : layout === 'carousel'
          ? 'scrollbar-hidden flex gap-4 overflow-x-auto overscroll-x-contain pb-3 snap-x snap-mandatory'
          : layout === 'list'
            ? 'space-y-3'
            : sectionCount === 1
              ? 'grid gap-4'
              : sectionCount === 2 || sectionCount === 4
                ? 'grid gap-4 sm:grid-cols-2'
                : 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3';

    const renderSection = (section: WebsiteSection, index: number) => {
        const isList = layout === 'list';
        const sectionImageClassName = isTimeline
            ? timelineAppearance === 'cards' ||
              timelineAppearance === 'alternating'
                ? 'h-36 w-full shrink-0 object-cover sm:h-40 sm:w-56 lg:w-64'
                : timelineAppearance === 'list'
                  ? 'order-first h-16 w-16 shrink-0 rounded-xl object-cover sm:h-20 sm:w-20'
                  : 'order-last h-16 w-16 shrink-0 rounded-xl object-cover sm:h-20 sm:w-20'
            : isList
              ? 'aspect-[16/10] w-full object-cover sm:aspect-auto sm:h-auto sm:w-48'
              : 'aspect-[16/10] w-full object-cover';
        const timelineDateLabel =
            section.timeline_date?.trim() ||
            `Milestone ${String(index + 1).padStart(2, '0')}`;
        const timelineItemPosition =
            timelineAppearance === 'alternating'
                ? index % 2 === 0
                    ? 'lg:w-[calc(50%-1.5rem)] lg:self-start'
                    : 'lg:w-[calc(50%-1.5rem)] lg:self-end'
                : '';
        const timelineMarkerPosition =
            timelineAppearance === 'alternating'
                ? index % 2 === 0
                    ? 'lg:left-auto lg:right-[-2.125rem] lg:translate-x-0'
                    : 'lg:left-[-2.125rem] lg:translate-x-0'
                : '';
        const timelineItemIndentClassName =
            timelineAppearance === 'alternating' ? 'ml-10 lg:ml-0' : 'ml-10';
        const timelineItemLayoutClassName = !isTimeline
            ? ''
            : timelineAppearance === 'cards' ||
                timelineAppearance === 'alternating'
              ? 'flex-col sm:flex-row'
              : isMinimalTimeline
                ? 'flex-col gap-3 sm:flex-row sm:items-center'
                : 'flex-col gap-3 border-b border-border/70 py-4 last:border-b-0 sm:flex-row sm:items-center';
        const timelineItemSurfaceClassName = isMinimalTimeline
            ? 'overflow-visible bg-transparent shadow-none'
            : isListTimeline
              ? 'overflow-visible rounded-none bg-transparent shadow-none'
              : 'overflow-hidden border border-border bg-card shadow-xs';
        const timelineItemRoundedClassName = isUnboxedTimeline
            ? 'rounded-none'
            : 'rounded-[1.5rem]';
        const transitionClass = SECTION_TRANSITION_CLASSES[transition];
        const initialScale = animation === 'zoom' ? 0.96 : 1;
        const initialY = animation === 'rise' ? 16 : 0;
        const initialX = animation === 'slide' ? 24 : 0;
        const initialFilter = animation === 'blur' ? 'blur(8px)' : 'blur(0px)';
        const shouldAnimateStack = isStackedList && !prefersReducedMotion;
        const isCurrentStackedSection = activeListIndex === index;
        const isTimelineItemComplete =
            isTimeline && index <= activeTimelineIndex;
        const isSectionExiting =
            shouldAnimateExit && sectionsOutsideViewport.has(index);
        const exitSlideX = index % 2 === 0 ? -24 : 24;

        return (
            <motion.article
                key={`${index}-${section.title}`}
                role={
                    layout === 'carousel'
                        ? 'group'
                        : isTimeline
                          ? 'listitem'
                          : undefined
                }
                aria-roledescription={
                    layout === 'carousel' ? 'slide' : undefined
                }
                aria-label={
                    layout === 'carousel'
                        ? `${index + 1} of ${group.sections.length}`
                        : undefined
                }
                data-carousel-slide={layout === 'carousel' ? '' : undefined}
                data-list-section-index={layout === 'list' ? index : undefined}
                data-section-item-index={index}
                data-timeline-item={isTimeline ? '' : undefined}
                data-timeline-complete={isTimelineItemComplete ? '' : undefined}
                data-timeline-active={
                    isTimeline && activeTimelineIndex === index ? '' : undefined
                }
                data-section-exit-animation={
                    shouldAnimateExit ? exitAnimation : undefined
                }
                initial={
                    shouldAnimate
                        ? {
                              opacity: 0,
                              x: initialX,
                              y: initialY,
                              scale: initialScale,
                              filter: initialFilter,
                          }
                        : false
                }
                animate={{
                    opacity: isSectionExiting ? 0 : 1,
                    x:
                        isSectionExiting && exitAnimation === 'slide'
                            ? exitSlideX
                            : 0,
                    y: 0,
                    scale:
                        isSectionExiting && exitAnimation === 'shrink'
                            ? 0.92
                            : shouldAnimateStack
                              ? isCurrentStackedSection
                                  ? 1.02
                                  : 0.96
                              : 1,
                    filter:
                        isSectionExiting && exitAnimation === 'blur'
                            ? 'blur(8px)'
                            : 'blur(0px)',
                }}
                transition={{
                    duration:
                        shouldAnimate || shouldAnimateStack || shouldAnimateExit
                            ? transition === 'fast'
                                ? 0.25
                                : transition === 'slow'
                                  ? 0.7
                                  : 0.45
                            : 0,
                    delay: shouldAnimate ? Math.min(index * 0.08, 0.4) : 0,
                    ease: 'easeOut',
                }}
                style={
                    shouldAnimateStack
                        ? {
                              top: `${96 + (index % 3) * 12}px`,
                              zIndex: index + 1,
                          }
                        : undefined
                }
                className={`group ${layout === 'carousel' ? `shrink-0 snap-start ${carouselSlideClassName}` : ''} ${isTimeline ? `relative z-10 ${timelineItemIndentClassName} ${timelineItemPosition} ${timelineItemLayoutClassName}` : ''} ${shouldAnimateStack ? 'sticky' : ''} ${isTimeline ? timelineItemRoundedClassName : 'rounded-[1.5rem]'} transition-[transform,box-shadow,background-color] ${transitionClass} ease-out ${SECTION_HOVER_EFFECT_CLASSES[hoverEffect]} motion-reduce:transition-none ${componentLibrary === 'built-in' ? (isTimeline ? timelineItemSurfaceClassName : `overflow-hidden border border-border bg-card ${isList ? 'flex flex-col rounded-xl sm:flex-row' : 'shadow-xs'}`) : ''}`}
            >
                {isTimeline && (
                    <span
                        aria-hidden="true"
                        data-timeline-marker={timelineDotStyle}
                        className={`absolute top-6 -left-[2.4rem] z-20 size-5 ${timelineDotStyle === 'diamond' ? 'rotate-45 rounded-sm' : 'rounded-full'} border-2 ${timelineMarkerPosition}`}
                        style={{
                            backgroundColor:
                                timelineDotStyle === 'solid' &&
                                isTimelineItemComplete
                                    ? timelineLineColor
                                    : 'var(--background)',
                            borderColor: timelineLineColor,
                        }}
                    >
                        {isTimelineItemComplete && (
                            <Check
                                aria-hidden="true"
                                className={`absolute inset-0 m-auto size-3 ${timelineDotStyle === 'diamond' ? '-rotate-45' : ''}`}
                                style={{
                                    color:
                                        timelineDotStyle === 'solid'
                                            ? 'var(--background)'
                                            : timelineLineColor,
                                }}
                            />
                        )}
                    </span>
                )}
                {componentLibrary === 'material-ui' ? (
                    <Card
                        variant="outlined"
                        sx={{
                            display: 'flex',
                            width: '100%',
                            flexDirection:
                                isList || isTimeline
                                    ? { xs: 'column', sm: 'row' }
                                    : 'column',
                            height: '100%',
                            overflow: 'hidden',
                            borderRadius: 'inherit',
                            borderColor: isUnboxedTimeline
                                ? 'transparent'
                                : 'var(--border)',
                            bgcolor: isUnboxedTimeline
                                ? 'transparent'
                                : 'var(--card)',
                            color: 'var(--card-foreground)',
                            boxShadow: isUnboxedTimeline ? 'none' : undefined,
                        }}
                    >
                        {section.image_url && (
                            <img
                                src={section.image_url}
                                alt={section.image_alt ?? ''}
                                loading="lazy"
                                className={sectionImageClassName}
                            />
                        )}
                        <CardContent
                            sx={{
                                display: 'flex',
                                flex: 1,
                                flexDirection: isList
                                    ? { xs: 'column', sm: 'row' }
                                    : 'column',
                                alignItems: 'flex-start',
                                gap: 2,
                                p: isMinimalTimeline
                                    ? { xs: 1, sm: 1 }
                                    : isListTimeline
                                      ? { xs: 1, sm: 1.5 }
                                      : { xs: 3, sm: 4 },
                                '&:last-child': {
                                    pb:
                                        isMinimalTimeline || isListTimeline
                                            ? { xs: 1, sm: 1.5 }
                                            : { xs: 3, sm: 4 },
                                },
                            }}
                        >
                            {!isTimeline && (
                                <span
                                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-sm font-bold ${isList ? '' : 'mb-7'} ${themeStyles.badge}`}
                                >
                                    {String(index + 1).padStart(2, '0')}
                                </span>
                            )}
                            <div className="w-full min-w-0">
                                {isTimeline && (
                                    <p
                                        data-timeline-date
                                        className="mb-3 inline-flex w-fit items-center rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold tracking-wide text-primary"
                                    >
                                        {timelineDateLabel}
                                    </p>
                                )}
                                <h3 className="text-xl font-semibold tracking-[-0.04em] text-card-foreground">
                                    {section.title}
                                </h3>
                                <p className="mt-3 text-sm leading-6 whitespace-pre-line text-muted-foreground">
                                    {section.body}
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <>
                        {section.image_url && (
                            <img
                                src={section.image_url}
                                alt={section.image_alt ?? ''}
                                loading="lazy"
                                className={sectionImageClassName}
                            />
                        )}
                        <div
                            className={`min-w-0 ${isList ? 'flex flex-1 items-start gap-4 p-5 sm:p-6' : isMinimalTimeline ? 'flex min-w-0 flex-1 items-center p-2 sm:p-3' : isListTimeline ? 'flex min-w-0 flex-1 items-center py-2 sm:py-3' : isTimeline ? 'flex min-w-0 flex-1 items-center p-5 sm:p-6' : 'p-7 sm:p-8'}`}
                        >
                            {!isTimeline && (
                                <span
                                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-sm font-bold ${isList ? '' : 'mb-7'} ${themeStyles.badge}`}
                                >
                                    {String(index + 1).padStart(2, '0')}
                                </span>
                            )}
                            <div className="w-full min-w-0">
                                {isTimeline && (
                                    <p
                                        data-timeline-date
                                        className="mb-3 inline-flex w-fit items-center rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold tracking-wide text-primary"
                                    >
                                        {timelineDateLabel}
                                    </p>
                                )}
                                <h3 className="text-xl font-semibold tracking-[-0.04em] text-card-foreground">
                                    {section.title}
                                </h3>
                                <p className="mt-3 text-sm leading-6 whitespace-pre-line text-muted-foreground">
                                    {section.body}
                                </p>
                            </div>
                        </div>
                    </>
                )}
            </motion.article>
        );
    };

    return (
        <section
            aria-labelledby={group.heading ? headingId : undefined}
            aria-label={
                group.heading ? undefined : `Content group ${groupIndex + 1}`
            }
            onMouseEnter={
                layout === 'carousel'
                    ? () => setIsCarouselHovered(true)
                    : undefined
            }
            onMouseLeave={
                layout === 'carousel'
                    ? () => setIsCarouselHovered(false)
                    : undefined
            }
            onFocusCapture={
                layout === 'carousel'
                    ? () => setIsCarouselFocused(true)
                    : undefined
            }
            onBlurCapture={
                layout === 'carousel'
                    ? (event) => {
                          const relatedTarget = event.relatedTarget;

                          if (
                              !(relatedTarget instanceof Node) ||
                              !event.currentTarget.contains(relatedTarget)
                          ) {
                              setIsCarouselFocused(false);
                          }
                      }
                    : undefined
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
                    {layout === 'carousel' && hasCarouselOverflow && (
                        <div className="ml-auto flex shrink-0 gap-2">
                            {!prefersReducedMotion && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        setIsCarouselPaused(
                                            (isPaused) => !isPaused,
                                        )
                                    }
                                    aria-label={`${isCarouselPaused ? 'Resume' : 'Pause'} ${group.heading || 'sections'} carousel`}
                                    aria-pressed={isCarouselPaused}
                                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                                >
                                    {isCarouselPaused ? (
                                        <Play className="h-4 w-4" />
                                    ) : (
                                        <Pause className="h-4 w-4" />
                                    )}
                                </button>
                            )}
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
                <MotionConfig reducedMotion="user">
                    <div
                        ref={
                            layout === 'carousel' ? carouselRef : sectionListRef
                        }
                        role={
                            layout === 'carousel'
                                ? 'region'
                                : isTimeline
                                  ? 'list'
                                  : undefined
                        }
                        aria-label={
                            layout === 'carousel'
                                ? `${group.heading || 'Sections'} carousel`
                                : isTimeline
                                  ? `${group.heading || 'Sections'} timeline`
                                  : undefined
                        }
                        aria-roledescription={
                            layout === 'carousel'
                                ? 'carousel'
                                : isTimeline
                                  ? 'timeline'
                                  : undefined
                        }
                        tabIndex={layout === 'carousel' ? 0 : undefined}
                        aria-live={layout === 'carousel' ? 'off' : undefined}
                        data-section-timeline={isTimeline ? '' : undefined}
                        data-timeline-appearance={
                            isTimeline ? timelineAppearance : undefined
                        }
                        data-section-exit-animation={
                            shouldAnimateExit ? exitAnimation : undefined
                        }
                        onKeyDown={
                            layout === 'carousel'
                                ? handleCarouselKeyDown
                                : undefined
                        }
                        className={sectionListClassName}
                    >
                        {isTimeline && (
                            <span
                                aria-hidden="true"
                                data-timeline-line
                                className={`pointer-events-none absolute inset-y-0 left-[0.55rem] z-0 w-0.5 rounded-full opacity-25 ${timelineAppearance === 'alternating' ? 'lg:left-1/2 lg:-translate-x-1/2' : ''}`}
                                style={{ backgroundColor: timelineLineColor }}
                            />
                        )}
                        {isTimeline && (
                            <span
                                ref={timelineProgressRef}
                                aria-hidden="true"
                                data-timeline-progress-line
                                className={`pointer-events-none absolute inset-y-0 left-[0.55rem] z-0 w-0.5 origin-top rounded-full ${timelineAppearance === 'alternating' ? 'lg:left-1/2 lg:-translate-x-1/2' : ''}`}
                                style={{
                                    backgroundColor: timelineLineColor,
                                    transform: 'scaleY(0)',
                                    transition: prefersReducedMotion
                                        ? 'none'
                                        : 'transform 180ms ease-out',
                                }}
                            />
                        )}
                        {group.sections.map(renderSection)}
                    </div>
                </MotionConfig>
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
            exit_animation: page.sections_exit_animation,
            hover_effect: page.sections_hover_effect,
            transition: page.sections_transition,
            component_library: page.sections_component_library,
            list_scroll_effect: page.sections_list_scroll_effect,
            timeline_line_color: page.sections_timeline_line_color,
            timeline_dot_style: page.sections_timeline_dot_style,
            timeline_appearance: page.sections_timeline_appearance,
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
