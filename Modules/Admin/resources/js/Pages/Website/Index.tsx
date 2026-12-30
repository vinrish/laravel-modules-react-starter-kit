import { useState, type FormEvent } from 'react';
import { Head, useForm, useHttp } from '@inertiajs/react';
import {
    ChevronDown,
    ChevronRight,
    ChevronUp,
    ImageUp,
    Plus,
    Save,
    Trash2,
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import WebsiteTemplateChooser from './WebsiteTemplateChooser';
import {
    buildWebsiteFromTemplate,
    type WebsiteTemplate,
} from './website-templates';
import { update as updateWebsite } from '@/routes/admin/website';
import { store as uploadWebsiteImage } from '@/routes/admin/website/images';
import {
    getWebsiteSectionThemeStyles,
    WEBSITE_SECTION_THEME_OPTIONS,
} from '@landingpage/lib/website-section-themes';
import type {
    WebsitePageContent,
    WebsiteSection,
    WebsiteSectionAnimation,
    WebsiteSectionComponentLibrary,
    WebsiteSectionHoverEffect,
    WebsiteSectionLayout,
    WebsiteSectionListScrollEffect,
    WebsiteSectionExitAnimation,
    WebsiteSectionGroup,
    WebsiteSectionTheme,
    WebsiteSectionTimelineAppearance,
    WebsiteSectionTimelineDotStyle,
    WebsiteSectionTransition,
    WebsiteSettingsData,
} from '@landingpage/types/website';

interface IndexProps {
    website: WebsiteSettingsData;
}

interface BuilderOption<Value extends string> {
    value: Value;
    label: string;
}

const SECTION_LAYOUT_OPTIONS = [
    { value: 'cards', label: 'Cards grid' },
    { value: 'carousel', label: 'Carousel' },
    { value: 'list', label: 'List rows' },
    { value: 'timeline', label: 'Timeline' },
] satisfies BuilderOption<WebsiteSectionLayout>[];

const SECTION_ANIMATION_OPTIONS = [
    { value: 'none', label: 'None' },
    { value: 'fade', label: 'Fade in' },
    { value: 'rise', label: 'Rise in' },
    { value: 'zoom', label: 'Zoom in' },
    { value: 'slide', label: 'Slide in' },
    { value: 'blur', label: 'Blur in' },
] satisfies BuilderOption<WebsiteSectionAnimation>[];

const SECTION_EXIT_ANIMATION_OPTIONS = [
    { value: 'none', label: 'No exit effect' },
    { value: 'fade', label: 'Fade out' },
    { value: 'slide', label: 'Slide out' },
    { value: 'shrink', label: 'Shrink out' },
    { value: 'blur', label: 'Blur out' },
] satisfies BuilderOption<WebsiteSectionExitAnimation>[];

const SECTION_HOVER_EFFECT_OPTIONS = [
    { value: 'none', label: 'No hover effect' },
    { value: 'lift', label: 'Lift' },
    { value: 'scale', label: 'Scale' },
    { value: 'glow', label: 'Glow' },
] satisfies BuilderOption<WebsiteSectionHoverEffect>[];

const SECTION_TRANSITION_OPTIONS = [
    { value: 'fast', label: 'Fast' },
    { value: 'normal', label: 'Standard' },
    { value: 'slow', label: 'Slow' },
] satisfies BuilderOption<WebsiteSectionTransition>[];

const SECTION_COMPONENT_LIBRARY_OPTIONS = [
    { value: 'built-in', label: 'Built-in components' },
    { value: 'material-ui', label: 'Material UI' },
] satisfies BuilderOption<WebsiteSectionComponentLibrary>[];

const SECTION_LIST_SCROLL_EFFECT_OPTIONS = [
    { value: 'none', label: 'No scroll effect' },
    { value: 'stack-zoom', label: 'Stack and zoom' },
] satisfies BuilderOption<WebsiteSectionListScrollEffect>[];

const SECTION_TIMELINE_DOT_STYLE_OPTIONS = [
    { value: 'solid', label: 'Solid dot' },
    { value: 'ring', label: 'Ring' },
    { value: 'diamond', label: 'Diamond' },
] satisfies BuilderOption<WebsiteSectionTimelineDotStyle>[];

const SECTION_TIMELINE_APPEARANCE_OPTIONS = [
    { value: 'cards', label: 'Cards' },
    { value: 'minimal', label: 'Minimal' },
    { value: 'list', label: 'Compact list' },
    { value: 'alternating', label: 'Alternating' },
] satisfies BuilderOption<WebsiteSectionTimelineAppearance>[];

interface BuilderSelectProps<Value extends string> {
    id: string;
    label: string;
    value: Value;
    options: readonly BuilderOption<Value>[];
    error?: string;
    onChange: (value: Value) => void;
}

function BuilderSelect<Value extends string>({
    id,
    label,
    value,
    options,
    error,
    onChange,
}: BuilderSelectProps<Value>) {
    return (
        <div className="space-y-1.5">
            <label
                htmlFor={id}
                className="block text-sm font-medium text-foreground"
            >
                {label}
            </label>
            <select
                id={id}
                value={value}
                onChange={(event) => onChange(event.target.value as Value)}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${id}-error` : undefined}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs outline-hidden transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
            >
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            {error && (
                <p id={`${id}-error`} className="text-xs text-destructive">
                    {error}
                </p>
            )}
        </div>
    );
}

interface SectionBuilderControlsProps {
    idPrefix: string;
    layout?: WebsiteSectionLayout | null;
    animation?: WebsiteSectionAnimation | null;
    exitAnimation?: WebsiteSectionExitAnimation | null;
    hoverEffect?: WebsiteSectionHoverEffect | null;
    transition?: WebsiteSectionTransition | null;
    componentLibrary?: WebsiteSectionComponentLibrary | null;
    listScrollEffect?: WebsiteSectionListScrollEffect | null;
    timelineLineColor?: string | null;
    timelineDotStyle?: WebsiteSectionTimelineDotStyle | null;
    timelineAppearance?: WebsiteSectionTimelineAppearance | null;
    errors: {
        layout?: string;
        animation?: string;
        exitAnimation?: string;
        hoverEffect?: string;
        transition?: string;
        componentLibrary?: string;
        listScrollEffect?: string;
        timelineLineColor?: string;
        timelineDotStyle?: string;
        timelineAppearance?: string;
    };
    onLayoutChange: (value: WebsiteSectionLayout) => void;
    onAnimationChange: (value: WebsiteSectionAnimation) => void;
    onExitAnimationChange: (value: WebsiteSectionExitAnimation) => void;
    onHoverEffectChange: (value: WebsiteSectionHoverEffect) => void;
    onTransitionChange: (value: WebsiteSectionTransition) => void;
    onComponentLibraryChange: (value: WebsiteSectionComponentLibrary) => void;
    onListScrollEffectChange: (value: WebsiteSectionListScrollEffect) => void;
    onTimelineLineColorChange: (value: string) => void;
    onTimelineDotStyleChange: (value: WebsiteSectionTimelineDotStyle) => void;
    onTimelineAppearanceChange: (
        value: WebsiteSectionTimelineAppearance,
    ) => void;
}

function SectionBuilderControls({
    idPrefix,
    layout,
    animation,
    exitAnimation,
    hoverEffect,
    transition,
    componentLibrary,
    listScrollEffect,
    timelineLineColor,
    timelineDotStyle,
    timelineAppearance,
    errors,
    onLayoutChange,
    onAnimationChange,
    onExitAnimationChange,
    onHoverEffectChange,
    onTransitionChange,
    onComponentLibraryChange,
    onListScrollEffectChange,
    onTimelineLineColorChange,
    onTimelineDotStyleChange,
    onTimelineAppearanceChange,
}: SectionBuilderControlsProps) {
    const activeLayout = layout ?? 'cards';

    return (
        <fieldset className="space-y-3 rounded-xl border border-border bg-muted/10 p-4">
            <legend className="px-1 text-sm font-semibold text-foreground">
                Section builder
            </legend>
            <p className="text-xs leading-5 text-muted-foreground">
                Choose a built-in layout and motion style. Animations respect
                visitors’ reduced-motion preferences.
            </p>
            <div
                className={`grid gap-4 sm:grid-cols-2 ${activeLayout === 'timeline' ? 'xl:grid-cols-5' : activeLayout === 'list' ? 'xl:grid-cols-7' : 'xl:grid-cols-6'}`}
            >
                <BuilderSelect
                    id={`${idPrefix}-layout`}
                    label="Layout"
                    value={activeLayout}
                    options={SECTION_LAYOUT_OPTIONS}
                    error={errors.layout}
                    onChange={onLayoutChange}
                />
                <BuilderSelect
                    id={`${idPrefix}-animation`}
                    label="Entrance animation"
                    value={animation ?? 'none'}
                    options={SECTION_ANIMATION_OPTIONS}
                    error={errors.animation}
                    onChange={onAnimationChange}
                />
                <BuilderSelect
                    id={`${idPrefix}-exit-animation`}
                    label="Exit animation"
                    value={exitAnimation ?? 'none'}
                    options={SECTION_EXIT_ANIMATION_OPTIONS}
                    error={errors.exitAnimation}
                    onChange={onExitAnimationChange}
                />
                <BuilderSelect
                    id={`${idPrefix}-hover-effect`}
                    label="Hover effect"
                    value={hoverEffect ?? 'lift'}
                    options={SECTION_HOVER_EFFECT_OPTIONS}
                    error={errors.hoverEffect}
                    onChange={onHoverEffectChange}
                />
                <BuilderSelect
                    id={`${idPrefix}-transition`}
                    label="Transition speed"
                    value={transition ?? 'normal'}
                    options={SECTION_TRANSITION_OPTIONS}
                    error={errors.transition}
                    onChange={onTransitionChange}
                />
                <BuilderSelect
                    id={`${idPrefix}-component-library`}
                    label="Component library"
                    value={componentLibrary ?? 'built-in'}
                    options={SECTION_COMPONENT_LIBRARY_OPTIONS}
                    error={errors.componentLibrary}
                    onChange={onComponentLibraryChange}
                />
                {activeLayout === 'list' && (
                    <BuilderSelect
                        id={`${idPrefix}-list-scroll-effect`}
                        label="List scroll effect"
                        value={listScrollEffect ?? 'none'}
                        options={SECTION_LIST_SCROLL_EFFECT_OPTIONS}
                        error={errors.listScrollEffect}
                        onChange={onListScrollEffectChange}
                    />
                )}
                {activeLayout === 'timeline' && (
                    <>
                        <div className="space-y-1.5">
                            <label
                                htmlFor={`${idPrefix}-timeline-line-color`}
                                className="block text-sm font-medium text-foreground"
                            >
                                Timeline line color
                            </label>
                            <input
                                id={`${idPrefix}-timeline-line-color`}
                                type="color"
                                value={timelineLineColor ?? '#94a3b8'}
                                onChange={(event) =>
                                    onTimelineLineColorChange(
                                        event.target.value,
                                    )
                                }
                                aria-invalid={Boolean(errors.timelineLineColor)}
                                aria-describedby={
                                    errors.timelineLineColor
                                        ? `${idPrefix}-timeline-line-color-error`
                                        : undefined
                                }
                                className="h-10 w-full cursor-pointer rounded-md border border-input bg-background p-1"
                            />
                            {errors.timelineLineColor && (
                                <p
                                    id={`${idPrefix}-timeline-line-color-error`}
                                    className="text-xs text-destructive"
                                >
                                    {errors.timelineLineColor}
                                </p>
                            )}
                        </div>
                        <BuilderSelect
                            id={`${idPrefix}-timeline-dot-style`}
                            label="Timeline marker"
                            value={timelineDotStyle ?? 'solid'}
                            options={SECTION_TIMELINE_DOT_STYLE_OPTIONS}
                            error={errors.timelineDotStyle}
                            onChange={onTimelineDotStyleChange}
                        />
                        <BuilderSelect
                            id={`${idPrefix}-timeline-appearance`}
                            label="Timeline appearance"
                            value={timelineAppearance ?? 'cards'}
                            options={SECTION_TIMELINE_APPEARANCE_OPTIONS}
                            error={errors.timelineAppearance}
                            onChange={onTimelineAppearanceChange}
                        />
                    </>
                )}
            </div>
        </fieldset>
    );
}

function getSectionTitle(
    section: WebsiteSection,
    sectionIndex: number,
): string {
    return section.title.trim() || `Untitled section ${sectionIndex + 1}`;
}

function getSectionProgress(sections: WebsiteSection[]): {
    completed: number;
    total: number;
} {
    return {
        completed: sections.filter(
            (section) =>
                section.title.trim().length > 0 &&
                section.body.trim().length > 0,
        ).length,
        total: sections.length,
    };
}

function getSectionProgressLabel(sections: WebsiteSection[]): string {
    const progress = getSectionProgress(sections);

    return progress.total === 0
        ? 'No sections'
        : `${progress.completed}/${progress.total} complete`;
}

interface SectionOutlineProps {
    sections: WebsiteSection[];
    groupLabel: string;
    errorPrefix: string;
    cardIdPrefix: string;
    expandedIndexes: number[];
    hasErrorsFor: (prefix: string) => boolean;
    onExpandAll: () => void;
    onCollapseAll: () => void;
    onSelectSection: (sectionIndex: number) => void;
}

function SectionOutline({
    sections,
    groupLabel,
    errorPrefix,
    cardIdPrefix,
    expandedIndexes,
    hasErrorsFor,
    onExpandAll,
    onCollapseAll,
    onSelectSection,
}: SectionOutlineProps) {
    const progress = getSectionProgress(sections);

    return (
        <aside
            aria-label={`${groupLabel} section outline`}
            className="space-y-3 rounded-xl border border-border bg-muted/20 p-4 lg:sticky lg:top-4 lg:max-h-[70vh] lg:self-start lg:overflow-y-auto"
        >
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <h5 className="truncate text-sm font-semibold text-foreground">
                        {groupLabel} outline
                    </h5>
                    <p className="mt-1 text-xs text-muted-foreground">
                        {progress.total === 0
                            ? 'No sections yet'
                            : `${progress.completed} of ${progress.total} complete`}
                    </p>
                </div>
                <div className="flex shrink-0 gap-1">
                    <button
                        type="button"
                        onClick={onExpandAll}
                        disabled={sections.length === 0}
                        className="rounded-md px-2 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/10 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        Expand all
                    </button>
                    <button
                        type="button"
                        onClick={onCollapseAll}
                        disabled={sections.length === 0}
                        className="rounded-md px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        Collapse all
                    </button>
                </div>
            </div>

            {sections.length > 0 && (
                <ol className="space-y-2">
                    {sections.map((section, sectionIndex) => {
                        const title = getSectionTitle(section, sectionIndex);
                        const isExpanded =
                            expandedIndexes.includes(sectionIndex);
                        const hasError = hasErrorsFor(
                            `${errorPrefix}.${sectionIndex}.`,
                        );
                        const isComplete =
                            section.title.trim().length > 0 &&
                            section.body.trim().length > 0;
                        const snippet = section.body.trim()
                            ? section.body.trim().replace(/\s+/g, ' ')
                            : 'Add a short summary to identify this section.';

                        return (
                            <li key={sectionIndex}>
                                <button
                                    type="button"
                                    aria-controls={`${cardIdPrefix}-${sectionIndex}-content`}
                                    aria-expanded={isExpanded}
                                    onClick={() =>
                                        onSelectSection(sectionIndex)
                                    }
                                    className={`w-full rounded-lg border p-3 text-left transition-colors ${
                                        isExpanded
                                            ? 'border-primary/40 bg-primary/5'
                                            : 'border-border bg-card hover:border-primary/30 hover:bg-muted/40'
                                    }`}
                                >
                                    <span className="flex items-start justify-between gap-3">
                                        <span className="min-w-0">
                                            <span className="block truncate text-sm font-semibold text-foreground">
                                                {sectionIndex + 1}. {title}
                                            </span>
                                            <span className="mt-1 line-clamp-2 block text-xs leading-5 text-muted-foreground">
                                                {snippet}
                                            </span>
                                        </span>
                                        <span
                                            className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${
                                                hasError
                                                    ? 'bg-destructive/10 text-destructive'
                                                    : isComplete
                                                      ? 'bg-primary/10 text-primary'
                                                      : 'bg-muted text-muted-foreground'
                                            }`}
                                        >
                                            {hasError
                                                ? 'Needs attention'
                                                : isComplete
                                                  ? 'Ready'
                                                  : 'Incomplete'}
                                        </span>
                                    </span>
                                </button>
                            </li>
                        );
                    })}
                </ol>
            )}
        </aside>
    );
}

interface ImageUploadProps {
    id: string;
    imageUrl?: string | null;
    error?: string;
    onChange: (url: string) => void;
    onUploadingChange: (change: number) => void;
}

function ImageUpload({
    id,
    imageUrl,
    error,
    onChange,
    onUploadingChange,
}: ImageUploadProps) {
    const upload = useHttp<{ image: File | null }, { url: string }>({
        image: null,
    });
    const [uploadError, setUploadError] = useState('');
    const [inputKey, setInputKey] = useState(0);

    const uploadImage = (image: File | undefined): void => {
        if (!image || upload.processing) {
            return;
        }

        setUploadError('');
        upload.transform(() => ({ image }));
        onUploadingChange(1);
        void upload
            .post(uploadWebsiteImage.url(), {
                onSuccess: (response) => {
                    onChange(response.url);
                    upload.reset();
                },
                onError: (errors) =>
                    setUploadError(
                        errors.image || 'Unable to upload this image.',
                    ),
                onHttpException: () => {
                    setUploadError(
                        'Unable to upload this image. Please try again.',
                    );
                    return false;
                },
                onNetworkError: () => {
                    setUploadError(
                        'Could not connect to upload the image. Please try again.',
                    );
                    return false;
                },
                onFinish: () => {
                    setInputKey((key) => key + 1);
                    onUploadingChange(-1);
                },
            })
            .catch(() => {});
    };

    return (
        <div className="space-y-3">
            {imageUrl && (
                <div className="relative max-w-sm overflow-hidden rounded-xl border border-border bg-muted">
                    <img
                        src={imageUrl}
                        alt=""
                        className="aspect-[16/9] w-full object-cover"
                    />
                </div>
            )}
            <label
                htmlFor={id}
                className="block text-sm font-medium text-foreground"
            >
                Choose an image to upload
            </label>
            <div className="flex flex-wrap items-center gap-3">
                <input
                    key={inputKey}
                    id={id}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    disabled={upload.processing}
                    onChange={(event) => uploadImage(event.target.files?.[0])}
                    className="max-w-full text-sm text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-muted file:px-3 file:py-2 file:text-sm file:font-semibold file:text-foreground"
                />
                {upload.processing && (
                    <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                        <ImageUp className="h-4 w-4" />
                        Uploading…
                    </span>
                )}
                {imageUrl && (
                    <button
                        type="button"
                        onClick={() => onChange('')}
                        disabled={upload.processing}
                        className="text-sm font-medium text-destructive hover:underline disabled:opacity-50"
                    >
                        Remove image
                    </button>
                )}
            </div>
            <p className="text-xs leading-5 text-muted-foreground">
                JPEG, PNG, WebP or GIF, up to 5 MB. Save the website after
                uploading to publish the image.
            </p>
            {(uploadError || error) && (
                <p role="alert" className="text-xs text-destructive">
                    {uploadError || error}
                </p>
            )}
        </div>
    );
}

export default function Index({ website }: IndexProps) {
    const websiteForm = useForm<WebsiteSettingsData>(website);
    const [uploadCount, setUploadCount] = useState(0);
    const [editorMode, setEditorMode] = useState<'manual' | 'templates'>(
        'manual',
    );
    const [appliedTemplateName, setAppliedTemplateName] = useState<
        string | null
    >(null);
    const [activePageIndex, setActivePageIndex] = useState(0);
    const [activeSectionGroupIndex, setActiveSectionGroupIndex] = useState(0);
    const [expandedSections, setExpandedSections] = useState<
        Record<string, number[]>
    >({});
    const updateUploadCount = (change: number): void =>
        setUploadCount((count) => count + change);
    const inputClassName =
        'w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-hidden focus:ring-1 focus:ring-ring';
    const errors = websiteForm.errors as Record<string, string>;

    const fieldError = (key: string): string | undefined => errors[key];

    const hasErrorsFor = (prefix: string): boolean =>
        Object.keys(errors).some((key) => key.startsWith(prefix));

    const getSectionGroupKey = (
        pageIndex: number,
        sectionGroupIndex: number,
    ): string => `${pageIndex}-${sectionGroupIndex}`;

    const getExpandedSectionIndexes = (
        pageIndex: number,
        sectionGroupIndex: number,
        sectionCount: number,
    ): number[] =>
        expandedSections[getSectionGroupKey(pageIndex, sectionGroupIndex)] ??
        (sectionCount > 0 ? [0] : []);

    const updateExpandedSectionIndexes = (
        pageIndex: number,
        sectionGroupIndex: number,
        sectionCount: number,
        update: (indexes: number[], isExplicit: boolean) => number[],
    ): void => {
        const key = getSectionGroupKey(pageIndex, sectionGroupIndex);

        setExpandedSections((groups) => ({
            ...groups,
            [key]: update(
                groups[key] ?? (sectionCount > 0 ? [0] : []),
                groups[key] !== undefined,
            ),
        }));
    };

    const setAllSectionsExpanded = (
        pageIndex: number,
        sectionGroupIndex: number,
        sectionCount: number,
        expanded: boolean,
    ): void => {
        setExpandedSections((groups) => ({
            ...groups,
            [getSectionGroupKey(pageIndex, sectionGroupIndex)]: expanded
                ? Array.from({ length: sectionCount }, (_, index) => index)
                : [],
        }));
    };

    const openSection = (
        pageIndex: number,
        sectionGroupIndex: number,
        sectionIndex: number,
        sectionCount: number,
        sectionCardId: string,
    ): void => {
        updateExpandedSectionIndexes(
            pageIndex,
            sectionGroupIndex,
            sectionCount,
            (indexes) =>
                indexes.includes(sectionIndex)
                    ? indexes
                    : [...indexes, sectionIndex],
        );
        window.requestAnimationFrame(() => {
            document
                .getElementById(sectionCardId)
                ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
    };

    const updatePage = <Key extends keyof WebsitePageContent>(
        pageIndex: number,
        key: Key,
        value: WebsitePageContent[Key],
    ): void => {
        websiteForm.setData((data) => ({
            ...data,
            pages: data.pages.map((page, index) =>
                index === pageIndex ? { ...page, [key]: value } : page,
            ),
        }));
    };

    const updateSection = <Key extends keyof WebsiteSection>(
        pageIndex: number,
        sectionIndex: number,
        key: Key,
        value: WebsiteSection[Key],
    ): void => {
        websiteForm.setData((data) => ({
            ...data,
            pages: data.pages.map((page, index) =>
                index === pageIndex
                    ? {
                          ...page,
                          sections: page.sections.map((section, index) =>
                              index === sectionIndex
                                  ? { ...section, [key]: value }
                                  : section,
                          ),
                      }
                    : page,
            ),
        }));
    };

    const renderField = (
        id: string,
        label: string,
        value: string,
        onChange: (value: string) => void,
        error?: string,
        multiline = false,
        placeholder?: string,
    ) => (
        <div className="space-y-1.5">
            <label
                htmlFor={id}
                className="block text-sm font-medium text-foreground"
            >
                {label}
            </label>
            {multiline ? (
                <textarea
                    id={id}
                    value={value}
                    placeholder={placeholder}
                    onChange={(event) => onChange(event.target.value)}
                    rows={4}
                    className={inputClassName}
                />
            ) : (
                <input
                    id={id}
                    type="text"
                    value={value}
                    placeholder={placeholder}
                    onChange={(event) => onChange(event.target.value)}
                    className={inputClassName}
                />
            )}
            {error && <p className="text-xs text-destructive">{error}</p>}
        </div>
    );

    const renderThemeSelect = (
        id: string,
        value: WebsiteSectionTheme | null | undefined,
        onChange: (theme: WebsiteSectionTheme) => void,
        error?: string,
    ) => (
        <div className="space-y-1.5">
            <label
                htmlFor={id}
                className="block text-sm font-medium text-foreground"
            >
                Color theme
            </label>
            <select
                id={id}
                value={value ?? 'default'}
                onChange={(event) =>
                    onChange(event.target.value as WebsiteSectionTheme)
                }
                className={inputClassName}
            >
                {WEBSITE_SECTION_THEME_OPTIONS.map((theme) => (
                    <option key={theme.value} value={theme.value}>
                        {theme.label}
                    </option>
                ))}
            </select>
            <div
                className={`flex items-center gap-3 rounded-lg border px-3 py-2 ${getWebsiteSectionThemeStyles(value).section}`}
            >
                <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${getWebsiteSectionThemeStyles(value).badge}`}
                >
                    Aa
                </span>
                <p className="text-xs font-medium text-foreground">
                    {WEBSITE_SECTION_THEME_OPTIONS.find(
                        (theme) => theme.value === (value ?? 'default'),
                    )?.label ?? 'Site default'}{' '}
                    preview
                </p>
            </div>
            <p className="text-xs text-muted-foreground">
                Preview updates immediately. Save website to publish; groups
                without sections stay hidden.
            </p>
            {error && <p className="text-xs text-destructive">{error}</p>}
        </div>
    );

    const addPage = (): void => {
        const newPageIndex = websiteForm.data.pages.length;
        const pageNumber = newPageIndex + 1;

        websiteForm.setData('pages', [
            ...websiteForm.data.pages,
            {
                slug: `new-page-${pageNumber}`,
                label: 'New page',
                eyebrow: 'A new page',
                title: 'Write a headline for your new page',
                description: 'Add a short introduction for visitors.',
                body: '',
                sections: [],
                cta_label: 'Learn more',
                cta_url: '/',
                show_in_navigation: true,
            },
        ]);
        setActivePageIndex(newPageIndex);
        setActiveSectionGroupIndex(0);
    };

    const removePage = (pageIndex: number): void => {
        const pages = websiteForm.data.pages.filter(
            (_, index) => index !== pageIndex,
        );

        websiteForm.setData('pages', pages);
        setExpandedSections({});
        setActivePageIndex((activeIndex) =>
            activeIndex === pageIndex
                ? Math.max(0, pageIndex - 1)
                : activeIndex > pageIndex
                  ? activeIndex - 1
                  : activeIndex,
        );
        setActiveSectionGroupIndex(0);
    };

    const movePage = (pageIndex: number, direction: -1 | 1): void => {
        const nextIndex = pageIndex + direction;

        if (nextIndex < 0 || nextIndex >= websiteForm.data.pages.length) {
            return;
        }

        const pages = [...websiteForm.data.pages];
        [pages[pageIndex], pages[nextIndex]] = [
            pages[nextIndex],
            pages[pageIndex],
        ];
        websiteForm.setData('pages', pages);
        setExpandedSections({});
        setActivePageIndex((activeIndex) =>
            activeIndex === pageIndex
                ? nextIndex
                : activeIndex === nextIndex
                  ? pageIndex
                  : activeIndex,
        );
    };

    const addSection = (pageIndex: number): void => {
        const page = websiteForm.data.pages[pageIndex];
        updatePage(pageIndex, 'sections', [
            ...page.sections,
            { title: 'New section', body: 'Add details for this section.' },
        ]);
        updateExpandedSectionIndexes(
            pageIndex,
            0,
            page.sections.length,
            (indexes) => [...new Set([...indexes, page.sections.length])],
        );
    };

    const removeSection = (pageIndex: number, sectionIndex: number): void => {
        const page = websiteForm.data.pages[pageIndex];
        const sections = page.sections.filter(
            (_, index) => index !== sectionIndex,
        );

        updatePage(pageIndex, 'sections', sections);
        updateExpandedSectionIndexes(
            pageIndex,
            0,
            page.sections.length,
            (indexes, isExplicit) => {
                const nextIndexes = indexes
                    .filter((index) => index !== sectionIndex)
                    .map((index) => (index > sectionIndex ? index - 1 : index));

                return !isExplicit &&
                    nextIndexes.length === 0 &&
                    sections.length > 0
                    ? [0]
                    : nextIndexes;
            },
        );
    };

    const moveSection = (
        pageIndex: number,
        sectionIndex: number,
        direction: -1 | 1,
    ): void => {
        const page = websiteForm.data.pages[pageIndex];
        const nextIndex = sectionIndex + direction;

        if (nextIndex < 0 || nextIndex >= page.sections.length) {
            return;
        }

        const sections = [...page.sections];
        [sections[sectionIndex], sections[nextIndex]] = [
            sections[nextIndex],
            sections[sectionIndex],
        ];
        updatePage(pageIndex, 'sections', sections);
        updateExpandedSectionIndexes(
            pageIndex,
            0,
            page.sections.length,
            (indexes) =>
                indexes.map((index) =>
                    index === sectionIndex
                        ? nextIndex
                        : index === nextIndex
                          ? sectionIndex
                          : index,
                ),
        );
    };

    const updateSectionGroup = <Key extends keyof WebsiteSectionGroup>(
        pageIndex: number,
        groupIndex: number,
        key: Key,
        value: WebsiteSectionGroup[Key],
    ): void => {
        const page = websiteForm.data.pages[pageIndex];
        const groups = page.additional_section_groups ?? [];

        updatePage(
            pageIndex,
            'additional_section_groups',
            groups.map((group, index) =>
                index === groupIndex ? { ...group, [key]: value } : group,
            ),
        );
    };

    const addSectionGroup = (pageIndex: number): void => {
        const page = websiteForm.data.pages[pageIndex];
        const groups = page.additional_section_groups ?? [];

        updatePage(pageIndex, 'additional_section_groups', [
            ...groups,
            { heading: 'New section group', theme: 'default', sections: [] },
        ]);
        setActiveSectionGroupIndex(groups.length + 1);
    };

    const removeSectionGroup = (
        pageIndex: number,
        groupIndex: number,
    ): void => {
        const page = websiteForm.data.pages[pageIndex];
        const groups = page.additional_section_groups ?? [];

        updatePage(
            pageIndex,
            'additional_section_groups',
            groups.filter((_, index) => index !== groupIndex),
        );
        setExpandedSections({});
        const removedTabIndex = groupIndex + 1;
        setActiveSectionGroupIndex((activeIndex) =>
            activeIndex === removedTabIndex
                ? 0
                : activeIndex > removedTabIndex
                  ? activeIndex - 1
                  : activeIndex,
        );
    };

    const moveSectionGroup = (
        pageIndex: number,
        groupIndex: number,
        direction: -1 | 1,
    ): void => {
        const page = websiteForm.data.pages[pageIndex];
        const groups = [...(page.additional_section_groups ?? [])];
        const nextIndex = groupIndex + direction;

        if (nextIndex < 0 || nextIndex >= groups.length) {
            return;
        }

        [groups[groupIndex], groups[nextIndex]] = [
            groups[nextIndex],
            groups[groupIndex],
        ];
        updatePage(pageIndex, 'additional_section_groups', groups);
        setExpandedSections({});
        setActiveSectionGroupIndex((activeIndex) =>
            activeIndex === groupIndex + 1
                ? nextIndex + 1
                : activeIndex === nextIndex + 1
                  ? groupIndex + 1
                  : activeIndex,
        );
    };

    const addGroupSection = (pageIndex: number, groupIndex: number): void => {
        const page = websiteForm.data.pages[pageIndex];
        const groups = page.additional_section_groups ?? [];

        updateSectionGroup(pageIndex, groupIndex, 'sections', [
            ...groups[groupIndex].sections,
            { title: 'New section', body: 'Add details for this section.' },
        ]);
        updateExpandedSectionIndexes(
            pageIndex,
            groupIndex + 1,
            groups[groupIndex].sections.length,
            (indexes) => [
                ...new Set([...indexes, groups[groupIndex].sections.length]),
            ],
        );
    };

    const updateGroupSection = <Key extends keyof WebsiteSection>(
        pageIndex: number,
        groupIndex: number,
        sectionIndex: number,
        key: Key,
        value: WebsiteSection[Key],
    ): void => {
        const page = websiteForm.data.pages[pageIndex];
        const groups = page.additional_section_groups ?? [];

        updateSectionGroup(
            pageIndex,
            groupIndex,
            'sections',
            groups[groupIndex].sections.map((section, index) =>
                index === sectionIndex ? { ...section, [key]: value } : section,
            ),
        );
    };

    const removeGroupSection = (
        pageIndex: number,
        groupIndex: number,
        sectionIndex: number,
    ): void => {
        const page = websiteForm.data.pages[pageIndex];
        const groups = page.additional_section_groups ?? [];
        const sections = groups[groupIndex].sections.filter(
            (_, index) => index !== sectionIndex,
        );

        updateSectionGroup(pageIndex, groupIndex, 'sections', sections);
        updateExpandedSectionIndexes(
            pageIndex,
            groupIndex + 1,
            groups[groupIndex].sections.length,
            (indexes, isExplicit) => {
                const nextIndexes = indexes
                    .filter((index) => index !== sectionIndex)
                    .map((index) => (index > sectionIndex ? index - 1 : index));

                return !isExplicit &&
                    nextIndexes.length === 0 &&
                    sections.length > 0
                    ? [0]
                    : nextIndexes;
            },
        );
    };

    const moveGroupSection = (
        pageIndex: number,
        groupIndex: number,
        sectionIndex: number,
        direction: -1 | 1,
    ): void => {
        const page = websiteForm.data.pages[pageIndex];
        const groups = page.additional_section_groups ?? [];
        const sections = [...groups[groupIndex].sections];
        const nextIndex = sectionIndex + direction;

        if (nextIndex < 0 || nextIndex >= sections.length) {
            return;
        }

        [sections[sectionIndex], sections[nextIndex]] = [
            sections[nextIndex],
            sections[sectionIndex],
        ];
        updateSectionGroup(pageIndex, groupIndex, 'sections', sections);
        updateExpandedSectionIndexes(
            pageIndex,
            groupIndex + 1,
            groups[groupIndex].sections.length,
            (indexes) =>
                indexes.map((index) =>
                    index === sectionIndex
                        ? nextIndex
                        : index === nextIndex
                          ? sectionIndex
                          : index,
                ),
        );
    };

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        if (uploadCount === 0) {
            websiteForm.put(updateWebsite.url(), { preserveScroll: true });
        }
    };

    const applyTemplate = (template: WebsiteTemplate): void => {
        websiteForm.setData(
            buildWebsiteFromTemplate(template, websiteForm.data),
        );
        websiteForm.clearErrors();
        setActivePageIndex(0);
        setActiveSectionGroupIndex(0);
        setExpandedSections({});
        setAppliedTemplateName(template.name);
        setEditorMode('manual');
    };

    return (
        <AppLayout
            title="Website editor"
            subtitle="Manage your public brand, navigation, and every page visitors can see."
            breadcrumbs={[
                { label: 'Admin', href: '/admin/dashboard' },
                { label: 'Website' },
            ]}
        >
            <Head title="Website editor" />

            <form onSubmit={submit} className="mx-auto max-w-5xl space-y-8">
                <section className="rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="max-w-2xl">
                            <p className="text-xs font-bold tracking-[0.16em] text-primary uppercase">
                                Website starting point
                            </p>
                            <h2 className="mt-2 text-xl font-semibold tracking-tight text-foreground">
                                Start with a template or build your own
                            </h2>
                            <p className="mt-1 text-sm leading-6 text-muted-foreground">
                                Templates create editable pages for your
                                industry. You can also keep organizing every
                                page and section yourself.
                            </p>
                        </div>
                        <div
                            role="group"
                            aria-label="Website starting point"
                            className="flex shrink-0 flex-col gap-2 sm:flex-row"
                        >
                            <button
                                type="button"
                                aria-pressed={editorMode === 'manual'}
                                onClick={() => setEditorMode('manual')}
                                className={`rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors ${editorMode === 'manual' ? 'border-primary bg-primary/5 text-foreground' : 'border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground'}`}
                            >
                                Organize pages yourself
                            </button>
                            <button
                                type="button"
                                aria-pressed={editorMode === 'templates'}
                                onClick={() => setEditorMode('templates')}
                                disabled={uploadCount > 0}
                                className={`rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-50 ${editorMode === 'templates' ? 'border-primary bg-primary/5 text-foreground' : 'border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground'}`}
                            >
                                Choose a template
                            </button>
                        </div>
                    </div>
                </section>

                {editorMode === 'templates' && (
                    <WebsiteTemplateChooser
                        onApply={applyTemplate}
                        onClose={() => setEditorMode('manual')}
                    />
                )}
                {editorMode === 'manual' && appliedTemplateName && (
                    <p
                        role="status"
                        className="rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-foreground"
                    >
                        {appliedTemplateName} is now an editable draft. Save the
                        website to publish it.
                    </p>
                )}
                <section
                    className={`rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8 ${editorMode === 'templates' ? 'hidden' : ''}`}
                >
                    <div className="max-w-2xl">
                        <p className="text-xs font-bold tracking-[0.16em] text-primary uppercase">
                            Brand identity
                        </p>
                        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-card-foreground">
                            Set the tone for your website
                        </h2>
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                            These details are shared across your public pages
                            and footer.
                        </p>
                    </div>
                    <div className="mt-7 grid gap-5 sm:grid-cols-2">
                        {renderField(
                            'site-name',
                            'Website name',
                            websiteForm.data.site_name,
                            (value) => websiteForm.setData('site_name', value),
                            fieldError('site_name'),
                        )}
                        {renderField(
                            'site-tagline',
                            'Tagline',
                            websiteForm.data.site_tagline,
                            (value) =>
                                websiteForm.setData('site_tagline', value),
                            fieldError('site_tagline'),
                        )}
                        {renderField(
                            'contact-email',
                            'Contact email',
                            websiteForm.data.contact_email,
                            (value) =>
                                websiteForm.setData('contact_email', value),
                            fieldError('contact_email'),
                        )}
                        {renderField(
                            'contact-phone',
                            'Contact phone',
                            websiteForm.data.contact_phone,
                            (value) =>
                                websiteForm.setData('contact_phone', value),
                            fieldError('contact_phone'),
                        )}
                    </div>
                </section>

                <section
                    className={`space-y-5 ${editorMode === 'templates' ? 'hidden' : ''}`}
                >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="text-xs font-bold tracking-[0.16em] text-primary uppercase">
                                Pages & navigation
                            </p>
                            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
                                Build your website pages
                            </h2>
                            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                                Each page can appear in the navbar, with its own
                                headline, story, images, sections, and call to
                                action.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={addPage}
                            disabled={
                                websiteForm.data.pages.length >= 20 ||
                                uploadCount > 0
                            }
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted disabled:opacity-50"
                        >
                            <Plus className="h-4 w-4" />
                            Add page
                        </button>
                    </div>
                    {fieldError('pages') && (
                        <p className="text-sm text-destructive">
                            {fieldError('pages')}
                        </p>
                    )}
                    {websiteForm.hasErrors && (
                        <p role="alert" className="text-sm text-destructive">
                            The website could not be saved. Review the
                            highlighted fields and try again.
                        </p>
                    )}

                    <div
                        role="group"
                        aria-label="Website pages"
                        className="flex gap-2 overflow-x-auto border-b border-border pb-2"
                    >
                        {websiteForm.data.pages.map((page, pageIndex) => {
                            const pageHasErrors = hasErrorsFor(
                                `pages.${pageIndex}.`,
                            );

                            return (
                                <button
                                    key={pageIndex}
                                    id={`website-page-tab-${pageIndex}`}
                                    type="button"
                                    disabled={uploadCount > 0}
                                    aria-pressed={pageIndex === activePageIndex}
                                    onClick={() => {
                                        setActivePageIndex(pageIndex);
                                        setActiveSectionGroupIndex(0);
                                    }}
                                    className={`flex shrink-0 flex-col items-start rounded-t-lg border-b-2 px-4 py-3 text-left transition-colors ${
                                        pageIndex === activePageIndex
                                            ? 'border-primary bg-primary/5 text-foreground'
                                            : 'border-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                                    }`}
                                >
                                    <span className="flex items-center gap-2 text-sm font-semibold">
                                        {page.label || `Page ${pageIndex + 1}`}
                                        {pageHasErrors && (
                                            <span
                                                role="img"
                                                aria-label="Has validation errors"
                                                className="h-2 w-2 rounded-full bg-destructive"
                                            />
                                        )}
                                    </span>
                                    <span className="mt-1 text-xs text-muted-foreground">
                                        {page.slug === 'home'
                                            ? 'Home page'
                                            : `/${page.slug}`}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <div className="space-y-4">
                        {websiteForm.data.pages.map((page, pageIndex) =>
                            pageIndex === activePageIndex ? (
                                <article
                                    key={pageIndex}
                                    id={`website-page-${pageIndex}`}
                                    aria-labelledby={`website-page-tab-${pageIndex}`}
                                    className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs"
                                >
                                    <div className="flex items-center justify-between gap-4 border-b border-border bg-muted/30 px-5 py-4 sm:px-6">
                                        <div className="min-w-0">
                                            <h3 className="truncate font-semibold text-foreground">
                                                {page.label || 'Untitled page'}
                                            </h3>
                                            <p className="mt-1 truncate text-xs text-muted-foreground">
                                                /
                                                {page.slug === 'home'
                                                    ? ''
                                                    : [
                                                            'features',
                                                            'about',
                                                            'contact',
                                                        ].includes(page.slug)
                                                      ? page.slug
                                                      : `pages/${page.slug}`}
                                            </p>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-1">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    movePage(pageIndex, -1)
                                                }
                                                disabled={
                                                    pageIndex === 0 ||
                                                    uploadCount > 0
                                                }
                                                aria-label={`Move ${page.label} earlier`}
                                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"
                                            >
                                                <ChevronUp className="h-4 w-4" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    movePage(pageIndex, 1)
                                                }
                                                disabled={
                                                    pageIndex ===
                                                        websiteForm.data.pages
                                                            .length -
                                                            1 || uploadCount > 0
                                                }
                                                aria-label={`Move ${page.label} later`}
                                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"
                                            >
                                                <ChevronDown className="h-4 w-4" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    removePage(pageIndex)
                                                }
                                                disabled={
                                                    page.slug === 'home' ||
                                                    uploadCount > 0
                                                }
                                                aria-label={`Remove ${page.label} page`}
                                                title={
                                                    page.slug === 'home'
                                                        ? 'The home page is required'
                                                        : 'Remove page'
                                                }
                                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:cursor-not-allowed disabled:opacity-30"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="space-y-6 p-5 sm:p-6">
                                        <div className="grid gap-5 sm:grid-cols-2">
                                            {renderField(
                                                `pages-${pageIndex}-label`,
                                                'Navbar label',
                                                page.label,
                                                (value) =>
                                                    updatePage(
                                                        pageIndex,
                                                        'label',
                                                        value,
                                                    ),
                                                fieldError(
                                                    `pages.${pageIndex}.label`,
                                                ),
                                            )}
                                            {renderField(
                                                `pages-${pageIndex}-slug`,
                                                'Page slug',
                                                page.slug,
                                                (value) =>
                                                    updatePage(
                                                        pageIndex,
                                                        'slug',
                                                        value,
                                                    ),
                                                fieldError(
                                                    `pages.${pageIndex}.slug`,
                                                ),
                                            )}
                                            {renderField(
                                                `pages-${pageIndex}-eyebrow`,
                                                'Eyebrow',
                                                page.eyebrow,
                                                (value) =>
                                                    updatePage(
                                                        pageIndex,
                                                        'eyebrow',
                                                        value,
                                                    ),
                                                fieldError(
                                                    `pages.${pageIndex}.eyebrow`,
                                                ),
                                            )}
                                            {renderField(
                                                `pages-${pageIndex}-title`,
                                                'Headline',
                                                page.title,
                                                (value) =>
                                                    updatePage(
                                                        pageIndex,
                                                        'title',
                                                        value,
                                                    ),
                                                fieldError(
                                                    `pages.${pageIndex}.title`,
                                                ),
                                            )}
                                            <div className="sm:col-span-2">
                                                {renderField(
                                                    `pages-${pageIndex}-description`,
                                                    'Introduction',
                                                    page.description,
                                                    (value) =>
                                                        updatePage(
                                                            pageIndex,
                                                            'description',
                                                            value,
                                                        ),
                                                    fieldError(
                                                        `pages.${pageIndex}.description`,
                                                    ),
                                                    true,
                                                )}
                                            </div>
                                            <div className="sm:col-span-2">
                                                {renderField(
                                                    `pages-${pageIndex}-body-heading`,
                                                    'Page content heading',
                                                    page.body_heading ?? '',
                                                    (value) =>
                                                        updatePage(
                                                            pageIndex,
                                                            'body_heading',
                                                            value,
                                                        ),
                                                    fieldError(
                                                        `pages.${pageIndex}.body_heading`,
                                                    ),
                                                )}
                                            </div>
                                            <div className="sm:col-span-2">
                                                {renderField(
                                                    `pages-${pageIndex}-body`,
                                                    'Page content',
                                                    page.body ?? '',
                                                    (value) =>
                                                        updatePage(
                                                            pageIndex,
                                                            'body',
                                                            value,
                                                        ),
                                                    fieldError(
                                                        `pages.${pageIndex}.body`,
                                                    ),
                                                    true,
                                                )}
                                            </div>
                                        </div>

                                        <div className="space-y-4 rounded-xl border border-border bg-muted/30 p-4 sm:p-5">
                                            <div>
                                                <h4 className="text-sm font-semibold text-foreground">
                                                    Hero image
                                                </h4>
                                                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                                                    Optional. Add a description
                                                    for accessibility, or leave
                                                    it empty for a decorative
                                                    image.
                                                </p>
                                            </div>
                                            <ImageUpload
                                                id={`pages-${pageIndex}-image`}
                                                imageUrl={page.image_url}
                                                error={fieldError(
                                                    `pages.${pageIndex}.image_url`,
                                                )}
                                                onChange={(value) =>
                                                    updatePage(
                                                        pageIndex,
                                                        'image_url',
                                                        value,
                                                    )
                                                }
                                                onUploadingChange={
                                                    updateUploadCount
                                                }
                                            />
                                            {renderField(
                                                `pages-${pageIndex}-image-alt`,
                                                'Image description',
                                                page.image_alt ?? '',
                                                (value) =>
                                                    updatePage(
                                                        pageIndex,
                                                        'image_alt',
                                                        value,
                                                    ),
                                                fieldError(
                                                    `pages.${pageIndex}.image_alt`,
                                                ),
                                            )}
                                        </div>

                                        <label className="flex items-center gap-3 rounded-xl border border-border bg-muted/30 px-4 py-3 text-sm font-medium text-foreground">
                                            <input
                                                type="checkbox"
                                                checked={
                                                    page.show_in_navigation
                                                }
                                                onChange={(event) =>
                                                    updatePage(
                                                        pageIndex,
                                                        'show_in_navigation',
                                                        event.target.checked,
                                                    )
                                                }
                                                className="h-4 w-4 rounded border-input accent-primary"
                                            />
                                            Show this page in the main
                                            navigation
                                        </label>

                                        <div className="space-y-4 border-t border-border pt-5">
                                            <div
                                                role="group"
                                                aria-label={`Section groups for ${page.label || `page ${pageIndex + 1}`}`}
                                                className="flex gap-2 overflow-x-auto border-b border-border pb-2"
                                            >
                                                <button
                                                    id={`website-page-${pageIndex}-section-tab-0`}
                                                    type="button"
                                                    aria-pressed={
                                                        activeSectionGroupIndex ===
                                                        0
                                                    }
                                                    aria-controls={`website-page-${pageIndex}-section-panel-0`}
                                                    onClick={() =>
                                                        setActiveSectionGroupIndex(
                                                            0,
                                                        )
                                                    }
                                                    className={`shrink-0 rounded-t-lg border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
                                                        activeSectionGroupIndex ===
                                                        0
                                                            ? 'border-primary bg-primary/5 text-foreground'
                                                            : 'border-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                                                    }`}
                                                >
                                                    <span className="flex flex-col items-start">
                                                        <span className="inline-flex items-center gap-2">
                                                            {page.sections_heading ||
                                                                'Section group 1'}
                                                            {hasErrorsFor(
                                                                `pages.${pageIndex}.sections`,
                                                            ) && (
                                                                <span
                                                                    role="img"
                                                                    aria-label="Has validation errors"
                                                                    className="h-2 w-2 rounded-full bg-destructive"
                                                                />
                                                            )}
                                                        </span>
                                                        <span className="mt-1 text-xs font-normal text-muted-foreground">
                                                            {getSectionProgressLabel(
                                                                page.sections,
                                                            )}
                                                        </span>
                                                    </span>
                                                </button>
                                                {(
                                                    page.additional_section_groups ??
                                                    []
                                                ).map((group, groupIndex) => (
                                                    <button
                                                        key={groupIndex}
                                                        id={`website-page-${pageIndex}-section-tab-${groupIndex + 1}`}
                                                        type="button"
                                                        aria-pressed={
                                                            activeSectionGroupIndex ===
                                                            groupIndex + 1
                                                        }
                                                        aria-controls={`website-page-${pageIndex}-section-panel-${groupIndex + 1}`}
                                                        onClick={() =>
                                                            setActiveSectionGroupIndex(
                                                                groupIndex + 1,
                                                            )
                                                        }
                                                        className={`shrink-0 rounded-t-lg border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
                                                            activeSectionGroupIndex ===
                                                            groupIndex + 1
                                                                ? 'border-primary bg-primary/5 text-foreground'
                                                                : 'border-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                                                        }`}
                                                    >
                                                        <span className="flex flex-col items-start">
                                                            <span className="inline-flex items-center gap-2">
                                                                {group.heading ||
                                                                    `Section group ${groupIndex + 2}`}
                                                                {hasErrorsFor(
                                                                    `pages.${pageIndex}.additional_section_groups.${groupIndex}.`,
                                                                ) && (
                                                                    <span
                                                                        role="img"
                                                                        aria-label="Has validation errors"
                                                                        className="h-2 w-2 rounded-full bg-destructive"
                                                                    />
                                                                )}
                                                            </span>
                                                            <span className="mt-1 text-xs font-normal text-muted-foreground">
                                                                {getSectionProgressLabel(
                                                                    group.sections,
                                                                )}
                                                            </span>
                                                        </span>
                                                    </button>
                                                ))}
                                            </div>
                                            <div
                                                id={`website-page-${pageIndex}-section-panel-0`}
                                                role="tabpanel"
                                                aria-labelledby={`website-page-${pageIndex}-section-tab-0`}
                                                className={`space-y-4 ${activeSectionGroupIndex === 0 ? '' : 'hidden'}`}
                                            >
                                                <div className="flex items-center justify-between gap-3">
                                                    <div>
                                                        <h4 className="text-sm font-semibold text-foreground">
                                                            {page.sections_heading ||
                                                                'Section group 1'}
                                                        </h4>
                                                        <p className="mt-1 text-xs text-muted-foreground">
                                                            This is the first
                                                            content group below
                                                            the page
                                                            introduction.
                                                        </p>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            addSection(
                                                                pageIndex,
                                                            )
                                                        }
                                                        disabled={
                                                            page.sections
                                                                .length >= 12 ||
                                                            uploadCount > 0
                                                        }
                                                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary/10 disabled:opacity-50"
                                                    >
                                                        <Plus className="h-3.5 w-3.5" />
                                                        Add section
                                                    </button>
                                                </div>
                                                <div className="grid gap-4 sm:grid-cols-2">
                                                    {renderField(
                                                        `pages-${pageIndex}-sections-heading`,
                                                        'Group heading',
                                                        page.sections_heading ??
                                                            '',
                                                        (value) =>
                                                            updatePage(
                                                                pageIndex,
                                                                'sections_heading',
                                                                value,
                                                            ),
                                                        fieldError(
                                                            `pages.${pageIndex}.sections_heading`,
                                                        ),
                                                    )}
                                                    {renderThemeSelect(
                                                        `pages-${pageIndex}-sections-theme`,
                                                        page.sections_theme,
                                                        (value) =>
                                                            updatePage(
                                                                pageIndex,
                                                                'sections_theme',
                                                                value,
                                                            ),
                                                        fieldError(
                                                            `pages.${pageIndex}.sections_theme`,
                                                        ),
                                                    )}
                                                </div>
                                                <SectionBuilderControls
                                                    idPrefix={`pages-${pageIndex}-sections`}
                                                    layout={
                                                        page.sections_layout
                                                    }
                                                    animation={
                                                        page.sections_animation
                                                    }
                                                    exitAnimation={
                                                        page.sections_exit_animation
                                                    }
                                                    hoverEffect={
                                                        page.sections_hover_effect
                                                    }
                                                    transition={
                                                        page.sections_transition
                                                    }
                                                    componentLibrary={
                                                        page.sections_component_library
                                                    }
                                                    listScrollEffect={
                                                        page.sections_list_scroll_effect
                                                    }
                                                    timelineLineColor={
                                                        page.sections_timeline_line_color
                                                    }
                                                    timelineDotStyle={
                                                        page.sections_timeline_dot_style
                                                    }
                                                    timelineAppearance={
                                                        page.sections_timeline_appearance
                                                    }
                                                    errors={{
                                                        layout: fieldError(
                                                            `pages.${pageIndex}.sections_layout`,
                                                        ),
                                                        animation: fieldError(
                                                            `pages.${pageIndex}.sections_animation`,
                                                        ),
                                                        exitAnimation:
                                                            fieldError(
                                                                `pages.${pageIndex}.sections_exit_animation`,
                                                            ),
                                                        hoverEffect: fieldError(
                                                            `pages.${pageIndex}.sections_hover_effect`,
                                                        ),
                                                        transition: fieldError(
                                                            `pages.${pageIndex}.sections_transition`,
                                                        ),
                                                        componentLibrary:
                                                            fieldError(
                                                                `pages.${pageIndex}.sections_component_library`,
                                                            ),
                                                        listScrollEffect:
                                                            fieldError(
                                                                `pages.${pageIndex}.sections_list_scroll_effect`,
                                                            ),
                                                        timelineLineColor:
                                                            fieldError(
                                                                `pages.${pageIndex}.sections_timeline_line_color`,
                                                            ),
                                                        timelineDotStyle:
                                                            fieldError(
                                                                `pages.${pageIndex}.sections_timeline_dot_style`,
                                                            ),
                                                        timelineAppearance:
                                                            fieldError(
                                                                `pages.${pageIndex}.sections_timeline_appearance`,
                                                            ),
                                                    }}
                                                    onLayoutChange={(value) =>
                                                        updatePage(
                                                            pageIndex,
                                                            'sections_layout',
                                                            value,
                                                        )
                                                    }
                                                    onAnimationChange={(
                                                        value,
                                                    ) =>
                                                        updatePage(
                                                            pageIndex,
                                                            'sections_animation',
                                                            value,
                                                        )
                                                    }
                                                    onExitAnimationChange={(
                                                        value,
                                                    ) =>
                                                        updatePage(
                                                            pageIndex,
                                                            'sections_exit_animation',
                                                            value,
                                                        )
                                                    }
                                                    onHoverEffectChange={(
                                                        value,
                                                    ) =>
                                                        updatePage(
                                                            pageIndex,
                                                            'sections_hover_effect',
                                                            value,
                                                        )
                                                    }
                                                    onTransitionChange={(
                                                        value,
                                                    ) =>
                                                        updatePage(
                                                            pageIndex,
                                                            'sections_transition',
                                                            value,
                                                        )
                                                    }
                                                    onComponentLibraryChange={(
                                                        value,
                                                    ) =>
                                                        updatePage(
                                                            pageIndex,
                                                            'sections_component_library',
                                                            value,
                                                        )
                                                    }
                                                    onListScrollEffectChange={(
                                                        value,
                                                    ) =>
                                                        updatePage(
                                                            pageIndex,
                                                            'sections_list_scroll_effect',
                                                            value,
                                                        )
                                                    }
                                                    onTimelineLineColorChange={(
                                                        value,
                                                    ) =>
                                                        updatePage(
                                                            pageIndex,
                                                            'sections_timeline_line_color',
                                                            value,
                                                        )
                                                    }
                                                    onTimelineDotStyleChange={(
                                                        value,
                                                    ) =>
                                                        updatePage(
                                                            pageIndex,
                                                            'sections_timeline_dot_style',
                                                            value,
                                                        )
                                                    }
                                                    onTimelineAppearanceChange={(
                                                        value,
                                                    ) =>
                                                        updatePage(
                                                            pageIndex,
                                                            'sections_timeline_appearance',
                                                            value,
                                                        )
                                                    }
                                                />
                                                <div className="grid gap-5 lg:grid-cols-[minmax(15rem,0.8fr)_minmax(0,1.8fr)]">
                                                    <SectionOutline
                                                        sections={page.sections}
                                                        groupLabel={
                                                            page.sections_heading ||
                                                            'Section group 1'
                                                        }
                                                        errorPrefix={`pages.${pageIndex}.sections`}
                                                        cardIdPrefix={`website-section-${pageIndex}-0`}
                                                        expandedIndexes={getExpandedSectionIndexes(
                                                            pageIndex,
                                                            0,
                                                            page.sections
                                                                .length,
                                                        )}
                                                        hasErrorsFor={
                                                            hasErrorsFor
                                                        }
                                                        onExpandAll={() =>
                                                            setAllSectionsExpanded(
                                                                pageIndex,
                                                                0,
                                                                page.sections
                                                                    .length,
                                                                true,
                                                            )
                                                        }
                                                        onCollapseAll={() =>
                                                            setAllSectionsExpanded(
                                                                pageIndex,
                                                                0,
                                                                page.sections
                                                                    .length,
                                                                false,
                                                            )
                                                        }
                                                        onSelectSection={(
                                                            sectionIndex,
                                                        ) =>
                                                            openSection(
                                                                pageIndex,
                                                                0,
                                                                sectionIndex,
                                                                page.sections
                                                                    .length,
                                                                `website-section-${pageIndex}-0-${sectionIndex}`,
                                                            )
                                                        }
                                                    />
                                                    <div className="space-y-4">
                                                        {page.sections.map(
                                                            (
                                                                section,
                                                                sectionIndex,
                                                            ) => (
                                                                <div
                                                                    key={
                                                                        sectionIndex
                                                                    }
                                                                    id={`website-section-${pageIndex}-0-${sectionIndex}`}
                                                                    className="space-y-4 rounded-xl border border-border p-4"
                                                                >
                                                                    <div className="flex items-center justify-between gap-4">
                                                                        <button
                                                                            type="button"
                                                                            aria-expanded={getExpandedSectionIndexes(
                                                                                pageIndex,
                                                                                0,
                                                                                page
                                                                                    .sections
                                                                                    .length,
                                                                            ).includes(
                                                                                sectionIndex,
                                                                            )}
                                                                            aria-controls={`website-section-${pageIndex}-0-${sectionIndex}-content`}
                                                                            onClick={() =>
                                                                                updateExpandedSectionIndexes(
                                                                                    pageIndex,
                                                                                    0,
                                                                                    page
                                                                                        .sections
                                                                                        .length,
                                                                                    (
                                                                                        indexes,
                                                                                    ) =>
                                                                                        indexes.includes(
                                                                                            sectionIndex,
                                                                                        )
                                                                                            ? indexes.filter(
                                                                                                  (
                                                                                                      index,
                                                                                                  ) =>
                                                                                                      index !==
                                                                                                      sectionIndex,
                                                                                              )
                                                                                            : [
                                                                                                  ...indexes,
                                                                                                  sectionIndex,
                                                                                              ],
                                                                                )
                                                                            }
                                                                            className="flex min-w-0 flex-1 items-center gap-2 text-left"
                                                                        >
                                                                            {getExpandedSectionIndexes(
                                                                                pageIndex,
                                                                                0,
                                                                                page
                                                                                    .sections
                                                                                    .length,
                                                                            ).includes(
                                                                                sectionIndex,
                                                                            ) ? (
                                                                                <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
                                                                            ) : (
                                                                                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                                                                            )}
                                                                            <span className="min-w-0">
                                                                                <span className="block truncate text-sm font-semibold text-foreground">
                                                                                    {getSectionTitle(
                                                                                        section,
                                                                                        sectionIndex,
                                                                                    )}
                                                                                </span>
                                                                                {!getExpandedSectionIndexes(
                                                                                    pageIndex,
                                                                                    0,
                                                                                    page
                                                                                        .sections
                                                                                        .length,
                                                                                ).includes(
                                                                                    sectionIndex,
                                                                                ) &&
                                                                                    section.body.trim() && (
                                                                                        <span className="mt-1 block truncate text-xs font-normal text-muted-foreground">
                                                                                            {section.body
                                                                                                .trim()
                                                                                                .replace(
                                                                                                    /\s+/g,
                                                                                                    ' ',
                                                                                                )}
                                                                                        </span>
                                                                                    )}
                                                                            </span>
                                                                        </button>
                                                                        <div className="flex items-center gap-1">
                                                                            <button
                                                                                type="button"
                                                                                onClick={() =>
                                                                                    moveSection(
                                                                                        pageIndex,
                                                                                        sectionIndex,
                                                                                        -1,
                                                                                    )
                                                                                }
                                                                                disabled={
                                                                                    sectionIndex ===
                                                                                        0 ||
                                                                                    uploadCount >
                                                                                        0
                                                                                }
                                                                                aria-label={`Move ${getSectionTitle(section, sectionIndex)} earlier`}
                                                                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"
                                                                            >
                                                                                <ChevronUp className="h-4 w-4" />
                                                                            </button>
                                                                            <button
                                                                                type="button"
                                                                                onClick={() =>
                                                                                    moveSection(
                                                                                        pageIndex,
                                                                                        sectionIndex,
                                                                                        1,
                                                                                    )
                                                                                }
                                                                                disabled={
                                                                                    sectionIndex ===
                                                                                        page
                                                                                            .sections
                                                                                            .length -
                                                                                            1 ||
                                                                                    uploadCount >
                                                                                        0
                                                                                }
                                                                                aria-label={`Move ${getSectionTitle(section, sectionIndex)} later`}
                                                                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"
                                                                            >
                                                                                <ChevronDown className="h-4 w-4" />
                                                                            </button>
                                                                            <button
                                                                                type="button"
                                                                                onClick={() =>
                                                                                    removeSection(
                                                                                        pageIndex,
                                                                                        sectionIndex,
                                                                                    )
                                                                                }
                                                                                disabled={
                                                                                    uploadCount >
                                                                                    0
                                                                                }
                                                                                aria-label={`Remove ${getSectionTitle(section, sectionIndex)}`}
                                                                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-30"
                                                                            >
                                                                                <Trash2 className="h-4 w-4" />
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                    <div
                                                                        id={`website-section-${pageIndex}-0-${sectionIndex}-content`}
                                                                        className={`space-y-4 ${getExpandedSectionIndexes(pageIndex, 0, page.sections.length).includes(sectionIndex) ? '' : 'hidden'}`}
                                                                    >
                                                                        <div className="grid gap-4 sm:grid-cols-2">
                                                                            {renderField(
                                                                                `pages-${pageIndex}-sections-${sectionIndex}-title`,
                                                                                'Section title',
                                                                                section.title,
                                                                                (
                                                                                    value,
                                                                                ) =>
                                                                                    updateSection(
                                                                                        pageIndex,
                                                                                        sectionIndex,
                                                                                        'title',
                                                                                        value,
                                                                                    ),
                                                                                fieldError(
                                                                                    `pages.${pageIndex}.sections.${sectionIndex}.title`,
                                                                                ),
                                                                            )}
                                                                            {page.sections_layout ===
                                                                                'timeline' &&
                                                                                renderField(
                                                                                    `pages-${pageIndex}-sections-${sectionIndex}-timeline-date`,
                                                                                    'Milestone date / time',
                                                                                    section.timeline_date ??
                                                                                        '',
                                                                                    (
                                                                                        value,
                                                                                    ) =>
                                                                                        updateSection(
                                                                                            pageIndex,
                                                                                            sectionIndex,
                                                                                            'timeline_date',
                                                                                            value,
                                                                                        ),
                                                                                    fieldError(
                                                                                        `pages.${pageIndex}.sections.${sectionIndex}.timeline_date`,
                                                                                    ),
                                                                                    false,
                                                                                    'e.g. 2024, Spring 2025, 9:30 AM',
                                                                                )}
                                                                            {renderField(
                                                                                `pages-${pageIndex}-sections-${sectionIndex}-body`,
                                                                                'Section text',
                                                                                section.body,
                                                                                (
                                                                                    value,
                                                                                ) =>
                                                                                    updateSection(
                                                                                        pageIndex,
                                                                                        sectionIndex,
                                                                                        'body',
                                                                                        value,
                                                                                    ),
                                                                                fieldError(
                                                                                    `pages.${pageIndex}.sections.${sectionIndex}.body`,
                                                                                ),
                                                                                true,
                                                                            )}
                                                                            {renderField(
                                                                                `pages-${pageIndex}-sections-${sectionIndex}-image-alt`,
                                                                                'Image description',
                                                                                section.image_alt ??
                                                                                    '',
                                                                                (
                                                                                    value,
                                                                                ) =>
                                                                                    updateSection(
                                                                                        pageIndex,
                                                                                        sectionIndex,
                                                                                        'image_alt',
                                                                                        value,
                                                                                    ),
                                                                                fieldError(
                                                                                    `pages.${pageIndex}.sections.${sectionIndex}.image_alt`,
                                                                                ),
                                                                            )}
                                                                        </div>
                                                                        <ImageUpload
                                                                            id={`pages-${pageIndex}-sections-${sectionIndex}-image`}
                                                                            imageUrl={
                                                                                section.image_url
                                                                            }
                                                                            error={fieldError(
                                                                                `pages.${pageIndex}.sections.${sectionIndex}.image_url`,
                                                                            )}
                                                                            onChange={(
                                                                                value,
                                                                            ) =>
                                                                                updateSection(
                                                                                    pageIndex,
                                                                                    sectionIndex,
                                                                                    'image_url',
                                                                                    value,
                                                                                )
                                                                            }
                                                                            onUploadingChange={
                                                                                updateUploadCount
                                                                            }
                                                                        />
                                                                    </div>
                                                                </div>
                                                            ),
                                                        )}
                                                        {page.sections
                                                            .length === 0 && (
                                                            <p className="rounded-xl bg-muted/30 px-4 py-5 text-sm text-muted-foreground">
                                                                No sections yet.
                                                                Add one to show
                                                                more detail on
                                                                this page.
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="flex justify-end border-t border-border pt-4">
                                                    <button
                                                        type="submit"
                                                        disabled={
                                                            websiteForm.processing ||
                                                            uploadCount > 0
                                                        }
                                                        className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
                                                    >
                                                        <Save className="h-4 w-4" />
                                                        {websiteForm.processing
                                                            ? 'Saving changes…'
                                                            : 'Save website changes'}
                                                    </button>
                                                </div>
                                            </div>

                                            {(
                                                page.additional_section_groups ??
                                                []
                                            ).map((group, groupIndex) => (
                                                <div
                                                    key={groupIndex}
                                                    id={`website-page-${pageIndex}-section-panel-${groupIndex + 1}`}
                                                    role="tabpanel"
                                                    aria-labelledby={`website-page-${pageIndex}-section-tab-${groupIndex + 1}`}
                                                    className={`space-y-4 rounded-xl border border-border bg-muted/20 p-4 sm:p-5 ${activeSectionGroupIndex === groupIndex + 1 ? '' : 'hidden'}`}
                                                >
                                                    <div className="flex items-center justify-between gap-4">
                                                        <div>
                                                            <h4 className="text-sm font-semibold text-foreground">
                                                                {group.heading ||
                                                                    `Section group ${groupIndex + 2}`}
                                                            </h4>
                                                            <p className="mt-1 text-xs text-muted-foreground">
                                                                Add a heading
                                                                and cards for
                                                                another content
                                                                area.
                                                            </p>
                                                        </div>
                                                        <div className="flex shrink-0 items-center gap-1">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    moveSectionGroup(
                                                                        pageIndex,
                                                                        groupIndex,
                                                                        -1,
                                                                    )
                                                                }
                                                                disabled={
                                                                    groupIndex ===
                                                                        0 ||
                                                                    uploadCount >
                                                                        0
                                                                }
                                                                aria-label={`Move section group ${groupIndex + 2} earlier`}
                                                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"
                                                            >
                                                                <ChevronUp className="h-4 w-4" />
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    moveSectionGroup(
                                                                        pageIndex,
                                                                        groupIndex,
                                                                        1,
                                                                    )
                                                                }
                                                                disabled={
                                                                    groupIndex ===
                                                                        (page
                                                                            .additional_section_groups
                                                                            ?.length ??
                                                                            0) -
                                                                            1 ||
                                                                    uploadCount >
                                                                        0
                                                                }
                                                                aria-label={`Move section group ${groupIndex + 2} later`}
                                                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"
                                                            >
                                                                <ChevronDown className="h-4 w-4" />
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    removeSectionGroup(
                                                                        pageIndex,
                                                                        groupIndex,
                                                                    )
                                                                }
                                                                disabled={
                                                                    uploadCount >
                                                                    0
                                                                }
                                                                aria-label={`Remove section group ${groupIndex + 2}`}
                                                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:cursor-not-allowed disabled:opacity-30"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </button>
                                                        </div>
                                                    </div>

                                                    {renderField(
                                                        `pages-${pageIndex}-additional-section-groups-${groupIndex}-heading`,
                                                        'Group heading',
                                                        group.heading,
                                                        (value) =>
                                                            updateSectionGroup(
                                                                pageIndex,
                                                                groupIndex,
                                                                'heading',
                                                                value,
                                                            ),
                                                        fieldError(
                                                            `pages.${pageIndex}.additional_section_groups.${groupIndex}.heading`,
                                                        ),
                                                    )}
                                                    {renderThemeSelect(
                                                        `pages-${pageIndex}-additional-section-groups-${groupIndex}-theme`,
                                                        group.theme,
                                                        (value) =>
                                                            updateSectionGroup(
                                                                pageIndex,
                                                                groupIndex,
                                                                'theme',
                                                                value,
                                                            ),
                                                        fieldError(
                                                            `pages.${pageIndex}.additional_section_groups.${groupIndex}.theme`,
                                                        ),
                                                    )}
                                                    <SectionBuilderControls
                                                        idPrefix={`pages-${pageIndex}-additional-section-groups-${groupIndex}`}
                                                        layout={group.layout}
                                                        animation={
                                                            group.animation
                                                        }
                                                        exitAnimation={
                                                            group.exit_animation
                                                        }
                                                        hoverEffect={
                                                            group.hover_effect
                                                        }
                                                        transition={
                                                            group.transition
                                                        }
                                                        componentLibrary={
                                                            group.component_library
                                                        }
                                                        listScrollEffect={
                                                            group.list_scroll_effect
                                                        }
                                                        timelineLineColor={
                                                            group.timeline_line_color
                                                        }
                                                        timelineDotStyle={
                                                            group.timeline_dot_style
                                                        }
                                                        timelineAppearance={
                                                            group.timeline_appearance
                                                        }
                                                        errors={{
                                                            layout: fieldError(
                                                                `pages.${pageIndex}.additional_section_groups.${groupIndex}.layout`,
                                                            ),
                                                            animation:
                                                                fieldError(
                                                                    `pages.${pageIndex}.additional_section_groups.${groupIndex}.animation`,
                                                                ),
                                                            exitAnimation:
                                                                fieldError(
                                                                    `pages.${pageIndex}.additional_section_groups.${groupIndex}.exit_animation`,
                                                                ),
                                                            hoverEffect:
                                                                fieldError(
                                                                    `pages.${pageIndex}.additional_section_groups.${groupIndex}.hover_effect`,
                                                                ),
                                                            transition:
                                                                fieldError(
                                                                    `pages.${pageIndex}.additional_section_groups.${groupIndex}.transition`,
                                                                ),
                                                            componentLibrary:
                                                                fieldError(
                                                                    `pages.${pageIndex}.additional_section_groups.${groupIndex}.component_library`,
                                                                ),
                                                            listScrollEffect:
                                                                fieldError(
                                                                    `pages.${pageIndex}.additional_section_groups.${groupIndex}.list_scroll_effect`,
                                                                ),
                                                            timelineLineColor:
                                                                fieldError(
                                                                    `pages.${pageIndex}.additional_section_groups.${groupIndex}.timeline_line_color`,
                                                                ),
                                                            timelineDotStyle:
                                                                fieldError(
                                                                    `pages.${pageIndex}.additional_section_groups.${groupIndex}.timeline_dot_style`,
                                                                ),
                                                            timelineAppearance:
                                                                fieldError(
                                                                    `pages.${pageIndex}.additional_section_groups.${groupIndex}.timeline_appearance`,
                                                                ),
                                                        }}
                                                        onLayoutChange={(
                                                            value,
                                                        ) =>
                                                            updateSectionGroup(
                                                                pageIndex,
                                                                groupIndex,
                                                                'layout',
                                                                value,
                                                            )
                                                        }
                                                        onAnimationChange={(
                                                            value,
                                                        ) =>
                                                            updateSectionGroup(
                                                                pageIndex,
                                                                groupIndex,
                                                                'animation',
                                                                value,
                                                            )
                                                        }
                                                        onExitAnimationChange={(
                                                            value,
                                                        ) =>
                                                            updateSectionGroup(
                                                                pageIndex,
                                                                groupIndex,
                                                                'exit_animation',
                                                                value,
                                                            )
                                                        }
                                                        onHoverEffectChange={(
                                                            value,
                                                        ) =>
                                                            updateSectionGroup(
                                                                pageIndex,
                                                                groupIndex,
                                                                'hover_effect',
                                                                value,
                                                            )
                                                        }
                                                        onTransitionChange={(
                                                            value,
                                                        ) =>
                                                            updateSectionGroup(
                                                                pageIndex,
                                                                groupIndex,
                                                                'transition',
                                                                value,
                                                            )
                                                        }
                                                        onComponentLibraryChange={(
                                                            value,
                                                        ) =>
                                                            updateSectionGroup(
                                                                pageIndex,
                                                                groupIndex,
                                                                'component_library',
                                                                value,
                                                            )
                                                        }
                                                        onListScrollEffectChange={(
                                                            value,
                                                        ) =>
                                                            updateSectionGroup(
                                                                pageIndex,
                                                                groupIndex,
                                                                'list_scroll_effect',
                                                                value,
                                                            )
                                                        }
                                                        onTimelineLineColorChange={(
                                                            value,
                                                        ) =>
                                                            updateSectionGroup(
                                                                pageIndex,
                                                                groupIndex,
                                                                'timeline_line_color',
                                                                value,
                                                            )
                                                        }
                                                        onTimelineDotStyleChange={(
                                                            value,
                                                        ) =>
                                                            updateSectionGroup(
                                                                pageIndex,
                                                                groupIndex,
                                                                'timeline_dot_style',
                                                                value,
                                                            )
                                                        }
                                                        onTimelineAppearanceChange={(
                                                            value,
                                                        ) =>
                                                            updateSectionGroup(
                                                                pageIndex,
                                                                groupIndex,
                                                                'timeline_appearance',
                                                                value,
                                                            )
                                                        }
                                                    />

                                                    <div className="flex items-center justify-between gap-3">
                                                        <p className="text-xs text-muted-foreground">
                                                            Cards and images in
                                                            this group
                                                        </p>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                addGroupSection(
                                                                    pageIndex,
                                                                    groupIndex,
                                                                )
                                                            }
                                                            disabled={
                                                                group.sections
                                                                    .length >=
                                                                    12 ||
                                                                uploadCount > 0
                                                            }
                                                            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary/10 disabled:opacity-50"
                                                        >
                                                            <Plus className="h-3.5 w-3.5" />
                                                            Add section
                                                        </button>
                                                    </div>

                                                    <div className="grid gap-5 lg:grid-cols-[minmax(15rem,0.8fr)_minmax(0,1.8fr)]">
                                                        <SectionOutline
                                                            sections={
                                                                group.sections
                                                            }
                                                            groupLabel={
                                                                group.heading ||
                                                                `Section group ${groupIndex + 2}`
                                                            }
                                                            errorPrefix={`pages.${pageIndex}.additional_section_groups.${groupIndex}.sections`}
                                                            cardIdPrefix={`website-section-${pageIndex}-${groupIndex + 1}`}
                                                            expandedIndexes={getExpandedSectionIndexes(
                                                                pageIndex,
                                                                groupIndex + 1,
                                                                group.sections
                                                                    .length,
                                                            )}
                                                            hasErrorsFor={
                                                                hasErrorsFor
                                                            }
                                                            onExpandAll={() =>
                                                                setAllSectionsExpanded(
                                                                    pageIndex,
                                                                    groupIndex +
                                                                        1,
                                                                    group
                                                                        .sections
                                                                        .length,
                                                                    true,
                                                                )
                                                            }
                                                            onCollapseAll={() =>
                                                                setAllSectionsExpanded(
                                                                    pageIndex,
                                                                    groupIndex +
                                                                        1,
                                                                    group
                                                                        .sections
                                                                        .length,
                                                                    false,
                                                                )
                                                            }
                                                            onSelectSection={(
                                                                sectionIndex,
                                                            ) =>
                                                                openSection(
                                                                    pageIndex,
                                                                    groupIndex +
                                                                        1,
                                                                    sectionIndex,
                                                                    group
                                                                        .sections
                                                                        .length,
                                                                    `website-section-${pageIndex}-${groupIndex + 1}-${sectionIndex}`,
                                                                )
                                                            }
                                                        />
                                                        <div className="space-y-4">
                                                            {group.sections.map(
                                                                (
                                                                    section,
                                                                    sectionIndex,
                                                                ) => (
                                                                    <div
                                                                        key={
                                                                            sectionIndex
                                                                        }
                                                                        id={`website-section-${pageIndex}-${groupIndex + 1}-${sectionIndex}`}
                                                                        className="space-y-4 rounded-xl border border-border bg-card p-4"
                                                                    >
                                                                        <div className="flex items-center justify-between gap-4">
                                                                            <button
                                                                                type="button"
                                                                                aria-expanded={getExpandedSectionIndexes(
                                                                                    pageIndex,
                                                                                    groupIndex +
                                                                                        1,
                                                                                    group
                                                                                        .sections
                                                                                        .length,
                                                                                ).includes(
                                                                                    sectionIndex,
                                                                                )}
                                                                                aria-controls={`website-section-${pageIndex}-${groupIndex + 1}-${sectionIndex}-content`}
                                                                                onClick={() =>
                                                                                    updateExpandedSectionIndexes(
                                                                                        pageIndex,
                                                                                        groupIndex +
                                                                                            1,
                                                                                        group
                                                                                            .sections
                                                                                            .length,
                                                                                        (
                                                                                            indexes,
                                                                                        ) =>
                                                                                            indexes.includes(
                                                                                                sectionIndex,
                                                                                            )
                                                                                                ? indexes.filter(
                                                                                                      (
                                                                                                          index,
                                                                                                      ) =>
                                                                                                          index !==
                                                                                                          sectionIndex,
                                                                                                  )
                                                                                                : [
                                                                                                      ...indexes,
                                                                                                      sectionIndex,
                                                                                                  ],
                                                                                    )
                                                                                }
                                                                                className="flex min-w-0 flex-1 items-center gap-2 text-left"
                                                                            >
                                                                                {getExpandedSectionIndexes(
                                                                                    pageIndex,
                                                                                    groupIndex +
                                                                                        1,
                                                                                    group
                                                                                        .sections
                                                                                        .length,
                                                                                ).includes(
                                                                                    sectionIndex,
                                                                                ) ? (
                                                                                    <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
                                                                                ) : (
                                                                                    <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                                                                                )}
                                                                                <span className="min-w-0">
                                                                                    <span className="block truncate text-sm font-semibold text-foreground">
                                                                                        {getSectionTitle(
                                                                                            section,
                                                                                            sectionIndex,
                                                                                        )}
                                                                                    </span>
                                                                                    {!getExpandedSectionIndexes(
                                                                                        pageIndex,
                                                                                        groupIndex +
                                                                                            1,
                                                                                        group
                                                                                            .sections
                                                                                            .length,
                                                                                    ).includes(
                                                                                        sectionIndex,
                                                                                    ) &&
                                                                                        section.body.trim() && (
                                                                                            <span className="mt-1 block truncate text-xs font-normal text-muted-foreground">
                                                                                                {section.body
                                                                                                    .trim()
                                                                                                    .replace(
                                                                                                        /\s+/g,
                                                                                                        ' ',
                                                                                                    )}
                                                                                            </span>
                                                                                        )}
                                                                                </span>
                                                                            </button>
                                                                            <div className="flex items-center gap-1">
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() =>
                                                                                        moveGroupSection(
                                                                                            pageIndex,
                                                                                            groupIndex,
                                                                                            sectionIndex,
                                                                                            -1,
                                                                                        )
                                                                                    }
                                                                                    disabled={
                                                                                        sectionIndex ===
                                                                                            0 ||
                                                                                        uploadCount >
                                                                                            0
                                                                                    }
                                                                                    aria-label={`Move ${getSectionTitle(section, sectionIndex)} earlier in group ${groupIndex + 2}`}
                                                                                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"
                                                                                >
                                                                                    <ChevronUp className="h-4 w-4" />
                                                                                </button>
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() =>
                                                                                        moveGroupSection(
                                                                                            pageIndex,
                                                                                            groupIndex,
                                                                                            sectionIndex,
                                                                                            1,
                                                                                        )
                                                                                    }
                                                                                    disabled={
                                                                                        sectionIndex ===
                                                                                            group
                                                                                                .sections
                                                                                                .length -
                                                                                                1 ||
                                                                                        uploadCount >
                                                                                            0
                                                                                    }
                                                                                    aria-label={`Move ${getSectionTitle(section, sectionIndex)} later in group ${groupIndex + 2}`}
                                                                                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"
                                                                                >
                                                                                    <ChevronDown className="h-4 w-4" />
                                                                                </button>
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() =>
                                                                                        removeGroupSection(
                                                                                            pageIndex,
                                                                                            groupIndex,
                                                                                            sectionIndex,
                                                                                        )
                                                                                    }
                                                                                    disabled={
                                                                                        uploadCount >
                                                                                        0
                                                                                    }
                                                                                    aria-label={`Remove ${getSectionTitle(section, sectionIndex)} from group ${groupIndex + 2}`}
                                                                                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-30"
                                                                                >
                                                                                    <Trash2 className="h-4 w-4" />
                                                                                </button>
                                                                            </div>
                                                                        </div>
                                                                        <div
                                                                            id={`website-section-${pageIndex}-${groupIndex + 1}-${sectionIndex}-content`}
                                                                            className={`space-y-4 ${getExpandedSectionIndexes(pageIndex, groupIndex + 1, group.sections.length).includes(sectionIndex) ? '' : 'hidden'}`}
                                                                        >
                                                                            <div className="grid gap-4 sm:grid-cols-2">
                                                                                {renderField(
                                                                                    `pages-${pageIndex}-additional-section-groups-${groupIndex}-sections-${sectionIndex}-title`,
                                                                                    'Section title',
                                                                                    section.title,
                                                                                    (
                                                                                        value,
                                                                                    ) =>
                                                                                        updateGroupSection(
                                                                                            pageIndex,
                                                                                            groupIndex,
                                                                                            sectionIndex,
                                                                                            'title',
                                                                                            value,
                                                                                        ),
                                                                                    fieldError(
                                                                                        `pages.${pageIndex}.additional_section_groups.${groupIndex}.sections.${sectionIndex}.title`,
                                                                                    ),
                                                                                )}
                                                                                {group.layout ===
                                                                                    'timeline' &&
                                                                                    renderField(
                                                                                        `pages-${pageIndex}-additional-section-groups-${groupIndex}-sections-${sectionIndex}-timeline-date`,
                                                                                        'Milestone date / time',
                                                                                        section.timeline_date ??
                                                                                            '',
                                                                                        (
                                                                                            value,
                                                                                        ) =>
                                                                                            updateGroupSection(
                                                                                                pageIndex,
                                                                                                groupIndex,
                                                                                                sectionIndex,
                                                                                                'timeline_date',
                                                                                                value,
                                                                                            ),
                                                                                        fieldError(
                                                                                            `pages.${pageIndex}.additional_section_groups.${groupIndex}.sections.${sectionIndex}.timeline_date`,
                                                                                        ),
                                                                                        false,
                                                                                        'e.g. 2024, Spring 2025, 9:30 AM',
                                                                                    )}
                                                                                {renderField(
                                                                                    `pages-${pageIndex}-additional-section-groups-${groupIndex}-sections-${sectionIndex}-body`,
                                                                                    'Section text',
                                                                                    section.body,
                                                                                    (
                                                                                        value,
                                                                                    ) =>
                                                                                        updateGroupSection(
                                                                                            pageIndex,
                                                                                            groupIndex,
                                                                                            sectionIndex,
                                                                                            'body',
                                                                                            value,
                                                                                        ),
                                                                                    fieldError(
                                                                                        `pages.${pageIndex}.additional_section_groups.${groupIndex}.sections.${sectionIndex}.body`,
                                                                                    ),
                                                                                    true,
                                                                                )}
                                                                                {renderField(
                                                                                    `pages-${pageIndex}-additional-section-groups-${groupIndex}-sections-${sectionIndex}-image-alt`,
                                                                                    'Image description',
                                                                                    section.image_alt ??
                                                                                        '',
                                                                                    (
                                                                                        value,
                                                                                    ) =>
                                                                                        updateGroupSection(
                                                                                            pageIndex,
                                                                                            groupIndex,
                                                                                            sectionIndex,
                                                                                            'image_alt',
                                                                                            value,
                                                                                        ),
                                                                                    fieldError(
                                                                                        `pages.${pageIndex}.additional_section_groups.${groupIndex}.sections.${sectionIndex}.image_alt`,
                                                                                    ),
                                                                                )}
                                                                            </div>
                                                                            <ImageUpload
                                                                                id={`pages-${pageIndex}-additional-section-groups-${groupIndex}-sections-${sectionIndex}-image`}
                                                                                imageUrl={
                                                                                    section.image_url
                                                                                }
                                                                                error={fieldError(
                                                                                    `pages.${pageIndex}.additional_section_groups.${groupIndex}.sections.${sectionIndex}.image_url`,
                                                                                )}
                                                                                onChange={(
                                                                                    value,
                                                                                ) =>
                                                                                    updateGroupSection(
                                                                                        pageIndex,
                                                                                        groupIndex,
                                                                                        sectionIndex,
                                                                                        'image_url',
                                                                                        value,
                                                                                    )
                                                                                }
                                                                                onUploadingChange={
                                                                                    updateUploadCount
                                                                                }
                                                                            />
                                                                        </div>
                                                                    </div>
                                                                ),
                                                            )}
                                                            {group.sections
                                                                .length ===
                                                                0 && (
                                                                <p className="rounded-xl bg-muted/30 px-4 py-5 text-sm text-muted-foreground">
                                                                    No sections
                                                                    in this
                                                                    group yet.
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="flex justify-end border-t border-border pt-4">
                                                        <button
                                                            type="submit"
                                                            disabled={
                                                                websiteForm.processing ||
                                                                uploadCount > 0
                                                            }
                                                            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
                                                        >
                                                            <Save className="h-4 w-4" />
                                                            {websiteForm.processing
                                                                ? 'Saving changes…'
                                                                : 'Save website changes'}
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                addSectionGroup(pageIndex)
                                            }
                                            disabled={
                                                (page.additional_section_groups
                                                    ?.length ?? 0) >= 8 ||
                                                uploadCount > 0
                                            }
                                            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted disabled:opacity-50"
                                        >
                                            <Plus className="h-4 w-4" />
                                            Add section group
                                        </button>
                                        {fieldError(
                                            `pages.${pageIndex}.additional_section_groups`,
                                        ) && (
                                            <p className="text-sm text-destructive">
                                                {fieldError(
                                                    `pages.${pageIndex}.additional_section_groups`,
                                                )}
                                            </p>
                                        )}

                                        <div className="grid gap-5 border-t border-border pt-5 sm:grid-cols-2">
                                            {renderField(
                                                `pages-${pageIndex}-cta-label`,
                                                'Call-to-action label',
                                                page.cta_label,
                                                (value) =>
                                                    updatePage(
                                                        pageIndex,
                                                        'cta_label',
                                                        value,
                                                    ),
                                                fieldError(
                                                    `pages.${pageIndex}.cta_label`,
                                                ),
                                            )}
                                            {renderField(
                                                `pages-${pageIndex}-cta-url`,
                                                'Call-to-action path',
                                                page.cta_url,
                                                (value) =>
                                                    updatePage(
                                                        pageIndex,
                                                        'cta_url',
                                                        value,
                                                    ),
                                                fieldError(
                                                    `pages.${pageIndex}.cta_url`,
                                                ),
                                            )}
                                        </div>
                                    </div>
                                </article>
                            ) : null,
                        )}
                    </div>
                </section>
            </form>
        </AppLayout>
    );
}
