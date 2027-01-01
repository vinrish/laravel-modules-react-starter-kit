import { useState, type FormEvent } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { dashboard } from '@/routes/admin';
import {
    destroy as destroySmsTemplate,
    store as storeSmsTemplate,
    update as updateSmsTemplate,
} from '@/routes/admin/communications/sms-templates';
import { ArrowLeft, FileText, Plus, Trash2 } from 'lucide-react';

interface SmsTemplate {
    id: number | string;
    name: string;
    key: string;
    body: string;
    variables: string[];
}

interface SmsTemplateFormData {
    name: string;
    key: string;
    body: string;
}

interface IndexProps {
    templates: SmsTemplate[];
}

function templateVariables(body: string): string[] {
    return [
        ...new Set(
            Array.from(
                body.matchAll(/\{\{\s*([A-Za-z][A-Za-z0-9_]*)\s*\}\}/g),
                (match) => match[1],
            ),
        ),
    ];
}

export default function Index({ templates }: IndexProps) {
    const [editingTemplateId, setEditingTemplateId] = useState<
        number | string | null
    >(null);
    const form = useForm<SmsTemplateFormData>({ name: '', key: '', body: '' });
    const variables = templateVariables(form.data.body);

    function resetEditor(): void {
        setEditingTemplateId(null);
        form.clearErrors();
        form.setData({ name: '', key: '', body: '' });
    }

    function editTemplate(template: SmsTemplate): void {
        setEditingTemplateId(template.id);
        form.clearErrors();
        form.setData({
            name: template.name,
            key: template.key,
            body: template.body,
        });
    }

    function submitForm(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();

        if (editingTemplateId === null) {
            form.post(storeSmsTemplate.url(), {
                preserveScroll: true,
                onSuccess: resetEditor,
            });

            return;
        }

        form.put(updateSmsTemplate.url(editingTemplateId), {
            preserveScroll: true,
            onSuccess: resetEditor,
        });
    }

    function removeTemplate(template: SmsTemplate): void {
        if (!window.confirm(`Remove the ${template.name} SMS template?`)) {
            return;
        }

        router.delete(destroySmsTemplate.url(template.id), {
            preserveScroll: true,
        });
    }

    return (
        <AppLayout
            title="SMS Templates"
            subtitle="Create reusable message content independently of your SMS gateway settings."
            breadcrumbs={[
                { label: 'Admin', href: dashboard.url() },
                { label: 'Communications' },
                { label: 'SMS Templates' },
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
            <Head title="SMS Templates" />

            <div className="mx-auto max-w-6xl space-y-6">
                <section className="rounded-xl border border-border bg-card p-5 shadow-xs sm:p-7">
                    <div className="mb-6 flex items-start gap-3">
                        <div className="rounded-lg bg-primary/10 p-2 text-primary">
                            <FileText className="h-5 w-5" />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-foreground">
                                {editingTemplateId === null
                                    ? 'Create an SMS template'
                                    : 'Edit SMS template'}
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Use placeholders such as {'{{ student_name }}'}{' '}
                                in the message body. Application code supplies
                                their values when sending.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={submitForm} className="space-y-5">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className="space-y-1.5 text-sm font-medium text-foreground">
                                Template name
                                <input
                                    value={form.data.name}
                                    onChange={(event) =>
                                        form.setData('name', event.target.value)
                                    }
                                    maxLength={120}
                                    required
                                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                                    placeholder="e.g. Attendance alert"
                                />
                                {form.errors.name && (
                                    <span className="block text-xs text-destructive">
                                        {form.errors.name}
                                    </span>
                                )}
                            </label>

                            <label className="space-y-1.5 text-sm font-medium text-foreground">
                                Template key
                                <input
                                    value={form.data.key}
                                    onChange={(event) =>
                                        form.setData('key', event.target.value)
                                    }
                                    maxLength={100}
                                    pattern="[a-z][a-z0-9]*(?:[._-][a-z0-9]+)*"
                                    required
                                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                                    placeholder="attendance.absent"
                                />
                                <span className="block text-xs text-muted-foreground">
                                    Lowercase letters, numbers, dots,
                                    underscores, and hyphens.
                                </span>
                                {form.errors.key && (
                                    <span className="block text-xs text-destructive">
                                        {form.errors.key}
                                    </span>
                                )}
                            </label>
                        </div>

                        <label className="block space-y-1.5 text-sm font-medium text-foreground">
                            Message body
                            <textarea
                                value={form.data.body}
                                onChange={(event) =>
                                    form.setData('body', event.target.value)
                                }
                                maxLength={5000}
                                required
                                rows={5}
                                className="w-full resize-y rounded-lg border border-input bg-background px-3 py-2 text-sm"
                                placeholder="Hello {{ parent_name }}, {{ student_name }} was marked absent today."
                            />
                            {form.errors.body && (
                                <span className="block text-xs text-destructive">
                                    {form.errors.body}
                                </span>
                            )}
                        </label>

                        {variables.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="font-medium text-muted-foreground">
                                    Required values:
                                </span>
                                {variables.map((variable) => (
                                    <code
                                        key={variable}
                                        className="rounded bg-muted px-2 py-1 text-foreground"
                                    >
                                        {variable}
                                    </code>
                                ))}
                            </div>
                        )}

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
                                      ? 'Create template'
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
                            Saved templates
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Templates are independent of providers; the default
                            enabled gateway delivers messages when the
                            application sends one.
                        </p>
                    </div>

                    {templates.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-border bg-card px-6 py-10 text-center">
                            <p className="font-medium text-foreground">
                                No SMS templates created
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Create a template whenever a reusable
                                notification is needed.
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2">
                            {templates.map((template) => (
                                <article
                                    key={template.id}
                                    className="rounded-xl border border-border bg-card p-5 shadow-xs"
                                >
                                    <div className="flex items-start justify-between gap-4">
                                        <div>
                                            <h3 className="font-semibold text-foreground">
                                                {template.name}
                                            </h3>
                                            <code className="mt-1 inline-block rounded bg-muted px-2 py-1 text-xs text-muted-foreground">
                                                {template.key}
                                            </code>
                                        </div>
                                        <span className="text-xs text-muted-foreground">
                                            {template.variables.length} variable
                                            {template.variables.length === 1
                                                ? ''
                                                : 's'}
                                        </span>
                                    </div>

                                    <p className="mt-4 text-sm break-words whitespace-pre-wrap text-muted-foreground">
                                        {template.body}
                                    </p>

                                    <div className="mt-5 flex gap-2 border-t border-border pt-4">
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
                                            <Trash2 className="h-4 w-4" />
                                            Remove
                                        </button>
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
