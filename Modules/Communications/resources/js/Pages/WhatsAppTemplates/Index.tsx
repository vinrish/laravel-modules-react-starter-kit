import { useState, type FormEvent } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { dashboard } from '@/routes/admin';
import {
    destroy as destroyWhatsAppTemplate,
    store as storeWhatsAppTemplate,
    update as updateWhatsAppTemplate,
} from '@/routes/admin/communications/whatsapp-templates';
import { ArrowLeft, FileText, Plus, Trash2 } from 'lucide-react';

interface WhatsAppTemplate {
    id: number;
    name: string;
    key: string;
    templateName: string;
    languageCode: string;
    parameterNames: string[];
}

interface WhatsAppTemplateFormData {
    name: string;
    key: string;
    template_name: string;
    language_code: string;
    parameter_names: string[];
}

interface IndexProps {
    templates: WhatsAppTemplate[];
}

function emptyTemplateForm(): WhatsAppTemplateFormData {
    return {
        name: '',
        key: '',
        template_name: '',
        language_code: 'en_US',
        parameter_names: [],
    };
}

export default function Index({ templates }: IndexProps) {
    const [editingTemplateId, setEditingTemplateId] = useState<number | null>(
        null,
    );
    const form = useForm<WhatsAppTemplateFormData>(emptyTemplateForm());
    const parameterError =
        form.errors.parameter_names ?? form.errors['parameter_names.0'];

    function resetEditor(): void {
        setEditingTemplateId(null);
        form.clearErrors();
        form.setData(emptyTemplateForm());
    }

    function editTemplate(template: WhatsAppTemplate): void {
        setEditingTemplateId(template.id);
        form.clearErrors();
        form.setData({
            name: template.name,
            key: template.key,
            template_name: template.templateName,
            language_code: template.languageCode,
            parameter_names: [...template.parameterNames],
        });
    }

    function submitForm(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();

        if (editingTemplateId === null) {
            form.post(storeWhatsAppTemplate.url(), {
                preserveScroll: true,
                onSuccess: resetEditor,
            });

            return;
        }

        form.put(updateWhatsAppTemplate.url(editingTemplateId), {
            preserveScroll: true,
            onSuccess: resetEditor,
        });
    }

    function removeTemplate(template: WhatsAppTemplate): void {
        if (!window.confirm(`Remove the ${template.name} WhatsApp template?`)) {
            return;
        }

        router.delete(destroyWhatsAppTemplate.url(template.id), {
            preserveScroll: true,
        });
    }

    return (
        <AppLayout
            title="WhatsApp Templates"
            subtitle="Map application template keys to approved Meta WhatsApp templates."
            breadcrumbs={[
                { label: 'Admin', href: dashboard.url() },
                { label: 'Communications' },
                { label: 'WhatsApp Templates' },
            ]}
            action={
                <Link
                    href={dashboard.url()}
                    className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Admin Dashboard
                </Link>
            }
        >
            <Head title="WhatsApp Templates" />

            <div className="mx-auto max-w-6xl space-y-6">
                <section className="rounded-xl border border-border bg-card p-5 shadow-xs sm:p-7">
                    <div className="mb-6 flex items-start gap-3">
                        <div className="rounded-lg bg-primary/10 p-2 text-primary">
                            <FileText className="h-5 w-5" />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-foreground">
                                {editingTemplateId === null
                                    ? 'Add a WhatsApp template'
                                    : 'Edit WhatsApp template'}
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Create the template in Meta Business Manager and
                                wait for approval first. Enter its exact name
                                and language; parameter names map in order to
                                the approved template’s body placeholders{' '}
                                {'{{1}}'}, {'{{2}}'}, and so on.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={submitForm} className="space-y-5">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className="space-y-1.5 text-sm font-medium text-foreground">
                                Display name
                                <input
                                    value={form.data.name}
                                    onChange={(event) =>
                                        form.setData('name', event.target.value)
                                    }
                                    maxLength={120}
                                    required
                                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                                    placeholder="e.g. Enrollment reminder"
                                />
                                {form.errors.name && (
                                    <span className="block text-xs text-destructive">
                                        {form.errors.name}
                                    </span>
                                )}
                            </label>

                            <label className="space-y-1.5 text-sm font-medium text-foreground">
                                Application key
                                <input
                                    value={form.data.key}
                                    onChange={(event) =>
                                        form.setData('key', event.target.value)
                                    }
                                    maxLength={100}
                                    required
                                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                                    placeholder="e.g. enrollment.reminder"
                                />
                                {form.errors.key && (
                                    <span className="block text-xs text-destructive">
                                        {form.errors.key}
                                    </span>
                                )}
                            </label>

                            <label className="space-y-1.5 text-sm font-medium text-foreground">
                                Meta template name
                                <input
                                    value={form.data.template_name}
                                    onChange={(event) =>
                                        form.setData(
                                            'template_name',
                                            event.target.value,
                                        )
                                    }
                                    maxLength={512}
                                    required
                                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                                    placeholder="e.g. enrollment_reminder"
                                />
                                {form.errors.template_name && (
                                    <span className="block text-xs text-destructive">
                                        {form.errors.template_name}
                                    </span>
                                )}
                            </label>

                            <label className="space-y-1.5 text-sm font-medium text-foreground">
                                Language code
                                <input
                                    value={form.data.language_code}
                                    onChange={(event) =>
                                        form.setData(
                                            'language_code',
                                            event.target.value,
                                        )
                                    }
                                    maxLength={35}
                                    required
                                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                                    placeholder="e.g. en_US"
                                />
                                {form.errors.language_code && (
                                    <span className="block text-xs text-destructive">
                                        {form.errors.language_code}
                                    </span>
                                )}
                            </label>
                        </div>

                        <label className="block space-y-1.5 text-sm font-medium text-foreground">
                            Body parameter names (one per line, in Meta template
                            order)
                            <textarea
                                value={form.data.parameter_names.join('\n')}
                                onChange={(event) =>
                                    form.setData(
                                        'parameter_names',
                                        event.target.value
                                            .split(/\r?\n/)
                                            .map((name) => name.trim())
                                            .filter(Boolean),
                                    )
                                }
                                rows={4}
                                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                                placeholder={'first_name\nschool_name'}
                            />
                            {parameterError && (
                                <span className="block text-xs text-destructive">
                                    {parameterError}
                                </span>
                            )}
                        </label>

                        <div className="flex flex-wrap gap-3">
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
                            >
                                <Plus className="h-4 w-4" />
                                {form.processing
                                    ? 'Saving…'
                                    : editingTemplateId === null
                                      ? 'Add template'
                                      : 'Save changes'}
                            </button>
                            {editingTemplateId !== null && (
                                <button
                                    type="button"
                                    onClick={resetEditor}
                                    className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    </form>
                </section>

                <section className="space-y-4">
                    <div>
                        <h2 className="text-lg font-semibold text-foreground">
                            Configured templates
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Send one with{' '}
                            <span className="font-mono">sendTemplate()</span>{' '}
                            and its application key.
                        </p>
                    </div>

                    {templates.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center">
                            <p className="font-medium text-foreground">
                                No WhatsApp templates configured
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Add a mapping for an approved Meta message
                                template.
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-4 lg:grid-cols-2">
                            {templates.map((template) => (
                                <article
                                    key={template.id}
                                    className="rounded-xl border border-border bg-card p-5 shadow-xs"
                                >
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="min-w-0">
                                            <h3 className="font-semibold text-foreground">
                                                {template.name}
                                            </h3>
                                            <p className="mt-1 font-mono text-xs break-all text-muted-foreground">
                                                {template.key}
                                            </p>
                                            <p className="mt-3 text-sm text-muted-foreground">
                                                Meta template:{' '}
                                                <span className="font-mono text-foreground">
                                                    {template.templateName}
                                                </span>{' '}
                                                <span>
                                                    ({template.languageCode})
                                                </span>
                                            </p>
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                Body parameters:{' '}
                                                {template.parameterNames
                                                    .length > 0
                                                    ? template.parameterNames.join(
                                                          ', ',
                                                      )
                                                    : 'none'}
                                            </p>
                                        </div>
                                        <div className="flex shrink-0 gap-2">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    editTemplate(template)
                                                }
                                                className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    removeTemplate(template)
                                                }
                                                className="inline-flex items-center gap-1.5 rounded-lg border border-destructive/30 px-3 py-1.5 text-sm font-medium text-destructive hover:bg-destructive/5"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </AppLayout>
    );
}
