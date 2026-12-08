import { useState, type FormEvent } from 'react';
import { Head, useForm, useHttp } from '@inertiajs/react';
import {
    ChevronDown,
    ChevronUp,
    ImageUp,
    Plus,
    Save,
    Trash2,
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import { update as updateWebsite } from '@/routes/admin/website';
import { store as uploadWebsiteImage } from '@/routes/admin/website/images';
import {
    getWebsiteSectionThemeStyles,
    WEBSITE_SECTION_THEME_OPTIONS,
} from '@landingpage/lib/website-section-themes';
import type {
    WebsitePageContent,
    WebsiteSection,
    WebsiteSectionGroup,
    WebsiteSectionTheme,
    WebsiteSettingsData,
} from '@landingpage/types/website';

interface IndexProps {
    website: WebsiteSettingsData;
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
    const updateUploadCount = (change: number): void =>
        setUploadCount((count) => count + change);
    const inputClassName =
        'w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-hidden focus:ring-1 focus:ring-ring';
    const errors = websiteForm.errors as Record<string, string>;

    const fieldError = (key: string): string | undefined => errors[key];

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
                    onChange={(event) => onChange(event.target.value)}
                    rows={4}
                    className={inputClassName}
                />
            ) : (
                <input
                    id={id}
                    type="text"
                    value={value}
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
        const pageNumber = websiteForm.data.pages.length + 1;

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
    };

    const removePage = (pageIndex: number): void => {
        websiteForm.setData(
            'pages',
            websiteForm.data.pages.filter((_, index) => index !== pageIndex),
        );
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
    };

    const addSection = (pageIndex: number): void => {
        const page = websiteForm.data.pages[pageIndex];
        updatePage(pageIndex, 'sections', [
            ...page.sections,
            { title: 'New section', body: 'Add details for this section.' },
        ]);
    };

    const removeSection = (pageIndex: number, sectionIndex: number): void => {
        const page = websiteForm.data.pages[pageIndex];
        updatePage(
            pageIndex,
            'sections',
            page.sections.filter((_, index) => index !== sectionIndex),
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
    };

    const addGroupSection = (pageIndex: number, groupIndex: number): void => {
        const page = websiteForm.data.pages[pageIndex];
        const groups = page.additional_section_groups ?? [];

        updateSectionGroup(pageIndex, groupIndex, 'sections', [
            ...groups[groupIndex].sections,
            { title: 'New section', body: 'Add details for this section.' },
        ]);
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

        updateSectionGroup(
            pageIndex,
            groupIndex,
            'sections',
            groups[groupIndex].sections.filter(
                (_, index) => index !== sectionIndex,
            ),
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
    };

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        if (uploadCount === 0) {
            websiteForm.put(updateWebsite.url(), { preserveScroll: true });
        }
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
                <section className="rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8">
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

                <section className="space-y-5">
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

                    <div className="space-y-4">
                        {websiteForm.data.pages.map((page, pageIndex) => (
                            <article
                                key={pageIndex}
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
                                                Optional. Add a description for
                                                accessibility, or leave it empty
                                                for a decorative image.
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
                                            checked={page.show_in_navigation}
                                            onChange={(event) =>
                                                updatePage(
                                                    pageIndex,
                                                    'show_in_navigation',
                                                    event.target.checked,
                                                )
                                            }
                                            className="h-4 w-4 rounded border-input accent-primary"
                                        />
                                        Show this page in the main navigation
                                    </label>

                                    <div className="space-y-4 border-t border-border pt-5">
                                        <div className="flex items-center justify-between gap-3">
                                            <div>
                                                <h4 className="text-sm font-semibold text-foreground">
                                                    Section group 1
                                                </h4>
                                                <p className="mt-1 text-xs text-muted-foreground">
                                                    This is the first content
                                                    group below the page
                                                    introduction.
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    addSection(pageIndex)
                                                }
                                                disabled={
                                                    page.sections.length >=
                                                        12 || uploadCount > 0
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
                                                page.sections_heading ?? '',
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
                                        {page.sections.map(
                                            (section, sectionIndex) => (
                                                <div
                                                    key={sectionIndex}
                                                    className="space-y-4 rounded-xl border border-border p-4"
                                                >
                                                    <div className="flex items-center justify-between gap-4">
                                                        <h5 className="text-sm font-semibold text-foreground">
                                                            Section{' '}
                                                            {sectionIndex + 1}
                                                        </h5>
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
                                                                aria-label={`Move section ${sectionIndex + 1} earlier`}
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
                                                                aria-label={`Move section ${sectionIndex + 1} later`}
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
                                                                aria-label={`Remove section ${sectionIndex + 1}`}
                                                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-30"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                    <div className="grid gap-4 sm:grid-cols-2">
                                                        {renderField(
                                                            `pages-${pageIndex}-sections-${sectionIndex}-title`,
                                                            'Section title',
                                                            section.title,
                                                            (value) =>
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
                                                        {renderField(
                                                            `pages-${pageIndex}-sections-${sectionIndex}-body`,
                                                            'Section text',
                                                            section.body,
                                                            (value) =>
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
                                                            (value) =>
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
                                                        onChange={(value) =>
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
                                            ),
                                        )}
                                        {page.sections.length === 0 && (
                                            <p className="rounded-xl bg-muted/30 px-4 py-5 text-sm text-muted-foreground">
                                                No sections yet. Add one to show
                                                more detail on this page.
                                            </p>
                                        )}
                                    </div>

                                    {(page.additional_section_groups ?? []).map(
                                        (group, groupIndex) => (
                                            <div
                                                key={groupIndex}
                                                className="space-y-4 rounded-xl border border-border bg-muted/20 p-4 sm:p-5"
                                            >
                                                <div className="flex items-center justify-between gap-4">
                                                    <div>
                                                        <h4 className="text-sm font-semibold text-foreground">
                                                            Section group{' '}
                                                            {groupIndex + 2}
                                                        </h4>
                                                        <p className="mt-1 text-xs text-muted-foreground">
                                                            Add a heading and
                                                            cards for another
                                                            content area.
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
                                                                uploadCount > 0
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
                                                                uploadCount > 0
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
                                                                uploadCount > 0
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

                                                <div className="flex items-center justify-between gap-3">
                                                    <p className="text-xs text-muted-foreground">
                                                        Cards and images in this
                                                        group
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
                                                                .length >= 12 ||
                                                            uploadCount > 0
                                                        }
                                                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary/10 disabled:opacity-50"
                                                    >
                                                        <Plus className="h-3.5 w-3.5" />
                                                        Add section
                                                    </button>
                                                </div>

                                                {group.sections.map(
                                                    (section, sectionIndex) => (
                                                        <div
                                                            key={sectionIndex}
                                                            className="space-y-4 rounded-xl border border-border bg-card p-4"
                                                        >
                                                            <div className="flex items-center justify-between gap-4">
                                                                <h5 className="text-sm font-semibold text-foreground">
                                                                    Section{' '}
                                                                    {sectionIndex +
                                                                        1}
                                                                </h5>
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
                                                                        aria-label={`Move section ${sectionIndex + 1} in group ${groupIndex + 2} earlier`}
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
                                                                        aria-label={`Move section ${sectionIndex + 1} in group ${groupIndex + 2} later`}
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
                                                                        aria-label={`Remove section ${sectionIndex + 1} from group ${groupIndex + 2}`}
                                                                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-30"
                                                                    >
                                                                        <Trash2 className="h-4 w-4" />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                            <div className="grid gap-4 sm:grid-cols-2">
                                                                {renderField(
                                                                    `pages-${pageIndex}-additional-section-groups-${groupIndex}-sections-${sectionIndex}-title`,
                                                                    'Section title',
                                                                    section.title,
                                                                    (value) =>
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
                                                                {renderField(
                                                                    `pages-${pageIndex}-additional-section-groups-${groupIndex}-sections-${sectionIndex}-body`,
                                                                    'Section text',
                                                                    section.body,
                                                                    (value) =>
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
                                                                    (value) =>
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
                                                    ),
                                                )}
                                                {group.sections.length ===
                                                    0 && (
                                                    <p className="rounded-xl bg-muted/30 px-4 py-5 text-sm text-muted-foreground">
                                                        No sections in this
                                                        group yet.
                                                    </p>
                                                )}
                                            </div>
                                        ),
                                    )}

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
                        ))}
                    </div>
                </section>

                <div className="sticky bottom-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background/90 p-3 shadow-lg backdrop-blur">
                    {websiteForm.hasErrors && (
                        <p role="alert" className="text-sm text-destructive">
                            The website could not be saved. Review the
                            highlighted fields and try again.
                        </p>
                    )}
                    <button
                        type="submit"
                        disabled={websiteForm.processing || uploadCount > 0}
                        className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
                    >
                        <Save className="h-4 w-4" />
                        {websiteForm.processing
                            ? 'Saving website…'
                            : 'Save website'}
                    </button>
                </div>
            </form>
        </AppLayout>
    );
}
