import { useState } from 'react';
import { ArrowRight, Eye, Sparkles } from 'lucide-react';
import type { WebsiteTemplate } from './website-templates';
import { WEBSITE_TEMPLATES } from './website-templates';

interface WebsiteTemplateChooserProps {
    onApply: (template: WebsiteTemplate) => void;
    onClose: () => void;
}

export default function WebsiteTemplateChooser({
    onApply,
    onClose,
}: WebsiteTemplateChooserProps) {
    const [previewTemplateId, setPreviewTemplateId] = useState(
        WEBSITE_TEMPLATES[0].id,
    );
    const [previewPageSlug, setPreviewPageSlug] = useState('home');
    const [confirmingTemplateId, setConfirmingTemplateId] = useState<
        string | null
    >(null);
    const previewTemplate =
        WEBSITE_TEMPLATES.find(
            (template) => template.id === previewTemplateId,
        ) ?? WEBSITE_TEMPLATES[0];
    const confirmingTemplate = WEBSITE_TEMPLATES.find(
        (template) => template.id === confirmingTemplateId,
    );
    const homePage = previewTemplate.pages[0];
    const previewPage =
        previewTemplate.pages.find((page) => page.slug === previewPageSlug) ??
        homePage;

    return (
        <section className="space-y-6 rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <p className="text-xs font-bold tracking-[0.16em] text-primary uppercase">
                        Ready-made starting points
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
                        Choose a website template
                    </h2>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                        Preview sample pages, then apply the complete page
                        structure. Everything remains editable before you save.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
                >
                    Organize pages myself
                </button>
            </div>

            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(18rem,0.9fr)]">
                <div className="grid gap-3 sm:grid-cols-2">
                    {WEBSITE_TEMPLATES.map((template) => {
                        const templateHomePage = template.pages[0];
                        const isPreviewed = template.id === previewTemplate.id;

                        return (
                            <button
                                key={template.id}
                                type="button"
                                data-testid={`website-template-preview-${template.id}`}
                                aria-label={`Preview ${template.name}`}
                                aria-pressed={isPreviewed}
                                onClick={() => {
                                    setPreviewTemplateId(template.id);
                                    setPreviewPageSlug('home');
                                    setConfirmingTemplateId(null);
                                }}
                                className={`group overflow-hidden rounded-xl border text-left transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${isPreviewed ? 'border-primary ring-2 ring-primary/15' : 'border-border'}`}
                            >
                                <div
                                    className="min-h-36 border-b border-border/70 p-4"
                                    style={{
                                        backgroundColor: `${template.accentColor}0d`,
                                    }}
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span
                                            className="h-2 w-14 rounded-full"
                                            style={{
                                                backgroundColor:
                                                    template.accentColor,
                                            }}
                                        />
                                        <span className="text-[10px] font-medium text-muted-foreground">
                                            {template.pages.length} pages
                                        </span>
                                    </div>
                                    <p
                                        className="mt-5 line-clamp-1 text-[10px] font-bold tracking-wide uppercase"
                                        style={{ color: template.accentColor }}
                                    >
                                        {templateHomePage.eyebrow}
                                    </p>
                                    <p className="mt-1 line-clamp-2 text-sm leading-5 font-semibold text-foreground">
                                        {templateHomePage.title}
                                    </p>
                                    <div className="mt-3 flex gap-1.5">
                                        {templateHomePage.sections
                                            .slice(0, 3)
                                            .map((item) => (
                                                <span
                                                    key={item.title}
                                                    className="h-1.5 flex-1 rounded-full bg-foreground/10"
                                                />
                                            ))}
                                    </div>
                                </div>
                                <div className="p-4">
                                    <p className="text-[11px] font-semibold tracking-wide text-primary uppercase">
                                        {template.category}
                                    </p>
                                    <h3 className="mt-1 text-sm font-semibold text-foreground">
                                        {template.name}
                                    </h3>
                                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
                                        {template.description}
                                    </p>
                                    <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
                                        <Eye className="h-3.5 w-3.5" />
                                        Preview template
                                    </span>
                                </div>
                            </button>
                        );
                    })}
                </div>

                <aside
                    aria-label={`${previewTemplate.name} template preview`}
                    className="overflow-hidden rounded-2xl border border-border bg-background shadow-xs"
                >
                    <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
                        <div className="min-w-0">
                            <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
                                Live preview
                            </p>
                            <h3 className="mt-0.5 truncate text-sm font-semibold text-foreground">
                                {previewTemplate.name}
                            </h3>
                        </div>
                        <Sparkles className="h-4 w-4 shrink-0 text-primary" />
                    </div>
                    <div className="p-3 sm:p-4">
                        <div className="overflow-hidden rounded-xl border border-border bg-card">
                            <div className="flex min-h-10 items-center justify-between gap-2 border-b border-border px-3">
                                <span className="truncate text-xs font-bold text-foreground">
                                    {previewTemplate.organization}
                                </span>
                                <div
                                    role="group"
                                    aria-label="Preview template pages"
                                    className="flex flex-wrap justify-end gap-1"
                                >
                                    {previewTemplate.pages.map((page) => (
                                        <button
                                            key={page.slug}
                                            type="button"
                                            aria-pressed={
                                                previewPage.slug === page.slug
                                            }
                                            onClick={() =>
                                                setPreviewPageSlug(page.slug)
                                            }
                                            className={`rounded px-1.5 py-1 text-[9px] transition-colors ${previewPage.slug === page.slug ? 'font-semibold text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                                        >
                                            {page.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div
                                className="px-4 py-6 sm:px-5"
                                style={{
                                    backgroundColor: `${previewTemplate.accentColor}0d`,
                                }}
                            >
                                <p
                                    className="text-[9px] font-bold tracking-wide uppercase"
                                    style={{
                                        color: previewTemplate.accentColor,
                                    }}
                                >
                                    {previewPage.eyebrow}
                                </p>
                                <h4 className="mt-2 text-lg leading-tight font-bold tracking-tight text-foreground">
                                    {previewPage.title}
                                </h4>
                                <p className="mt-2 line-clamp-3 text-xs leading-5 text-muted-foreground">
                                    {previewPage.description}
                                </p>
                                <span
                                    className="mt-4 inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-[10px] font-semibold text-white"
                                    style={{
                                        backgroundColor:
                                            previewTemplate.accentColor,
                                    }}
                                >
                                    {previewPage.cta_label}
                                    <ArrowRight className="h-3 w-3" />
                                </span>
                            </div>
                            <div className="grid gap-2 p-3 sm:grid-cols-3">
                                {previewPage.sections
                                    .slice(0, 3)
                                    .map((item) => (
                                        <div
                                            key={item.title}
                                            className="rounded-lg border border-border bg-background p-2"
                                        >
                                            <span
                                                className="block h-1 w-6 rounded-full"
                                                style={{
                                                    backgroundColor:
                                                        previewTemplate.accentColor,
                                                }}
                                            />
                                            <p className="mt-2 line-clamp-1 text-[10px] font-semibold text-foreground">
                                                {item.title}
                                            </p>
                                            <p className="mt-1 line-clamp-2 text-[9px] leading-4 text-muted-foreground">
                                                {item.body}
                                            </p>
                                        </div>
                                    ))}
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() =>
                                setConfirmingTemplateId(previewTemplate.id)
                            }
                            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                        >
                            Use this template
                            <ArrowRight className="h-4 w-4" />
                        </button>
                    </div>
                </aside>
            </div>

            <p className="text-xs leading-5 text-muted-foreground">
                Applying a template replaces the current pages and sections. You
                can edit the sample content before saving; your contact email
                and phone number are kept.
            </p>

            {confirmingTemplate && (
                <div
                    role="alert"
                    className="flex flex-col gap-4 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                    <div>
                        <h3 className="text-sm font-semibold text-foreground">
                            Replace the current pages with{' '}
                            {confirmingTemplate.name}?
                        </h3>
                        <p className="mt-1 text-xs leading-5 text-muted-foreground">
                            Your unsaved page and section content will be
                            replaced. Contact details remain unchanged.
                        </p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                        <button
                            type="button"
                            onClick={() => setConfirmingTemplateId(null)}
                            className="rounded-lg border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={() => onApply(confirmingTemplate)}
                            className="rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                        >
                            Confirm and apply
                        </button>
                    </div>
                </div>
            )}
        </section>
    );
}
