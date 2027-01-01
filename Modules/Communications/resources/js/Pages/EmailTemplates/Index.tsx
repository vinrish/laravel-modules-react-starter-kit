import { useState, type FormEvent } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { dashboard } from '@/routes/admin';
import {
    destroy as destroyEmailTemplate,
    store as storeEmailTemplate,
    update as updateEmailTemplate,
} from '@/routes/admin/communications/email-templates';
import { ArrowLeft, FileText, Plus, Trash2 } from 'lucide-react';

interface EmailTemplate {
    id: number;
    name: string;
    key: string;
    subject: string;
    body: string;
    variables: string[];
}

interface EmailTemplateFormData {
    name: string;
    key: string;
    subject: string;
    body: string;
}

interface IndexProps {
    templates: EmailTemplate[];
}

function templateVariables(subject: string, body: string): string[] {
    return [
        ...new Set(
            Array.from(
                `${subject}\n${body}`.matchAll(
                    /\{\{\s*([A-Za-z][A-Za-z0-9_]*)\s*\}\}/g,
                ),
                (match) => match[1],
            ),
        ),
    ];
}

export default function Index({ templates }: IndexProps) {
    const [editingTemplateId, setEditingTemplateId] = useState<number | null>(
        null,
    );
    const form = useForm<EmailTemplateFormData>({
        name: '',
        key: '',
        subject: '',
        body: '',
    });
    const variables = templateVariables(form.data.subject, form.data.body);

    function resetEditor(): void {
        setEditingTemplateId(null);
        form.clearErrors();
        form.setData({ name: '', key: '', subject: '', body: '' });
    }

    function editTemplate(template: EmailTemplate): void {
        setEditingTemplateId(template.id);
        form.clearErrors();
        form.setData({
            name: template.name,
            key: template.key,
            subject: template.subject,
            body: template.body,
        });
    }

    function submitForm(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();

        if (editingTemplateId === null) {
            form.post(storeEmailTemplate.url(), {
                preserveScroll: true,
                onSuccess: resetEditor,
            });

            return;
        }

        form.put(updateEmailTemplate.url(editingTemplateId), {
            preserveScroll: true,
            onSuccess: resetEditor,
        });
    }

    function removeTemplate(template: EmailTemplate): void {
        if (!window.confirm(`Remove the ${template.name} email template?`)) {
            return;
        }

        router.delete(destroyEmailTemplate.url(template.id), {
            preserveScroll: true,
        });
    }

    return (
        <AppLayout
            title="Email Templates"
            subtitle="Create reusable email content independently of your SMTP gateway settings."
            breadcrumbs={[
                { label: 'Admin', href: dashboard.url() },
                { label: 'Communications' },
                { label: 'Email Templates' },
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
            <Head title="Email Templates" />

            <div className="mx-auto max-w-6xl space-y-6">
                <section className="rounded-xl border border-border bg-card p-5 shadow-xs sm:p-7">
                    <div className="mb-6 flex items-start gap-3">
                        <div className="rounded-lg bg-primary/10 p-2 text-primary">
                            <FileText className="h-5 w-5" />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-foreground">
                                {editingTemplateId === null
                                    ? 'Create an email template'
                                    : 'Edit email template'}
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Use placeholders such as {'{{ first_name }}'} in
                                the subject or body. Application code supplies
                                their values when sending. Body values are
                                HTML-escaped.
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
                                    placeholder="e.g. Welcome email"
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
                                    placeholder="accounts.welcome"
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
                            Subject
                            <input
                                value={form.data.subject}
                                onChange={(event) =>
                                    form.setData('subject', event.target.value)
                                }
                                maxLength={255}
                                required
                                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                                placeholder="Welcome, {{ first_name }}"
                            />
                            {form.errors.subject && (
                                <span className="block text-xs text-destructive">
                                    {form.errors.subject}
                                </span>
                            )}
                        </label>

                        <label className="block space-y-1.5 text-sm font-medium text-foreground">
                            HTML body
                            <textarea
                                value={form.data.body}
                                onChange={(event) =>
                                    form.setData('body', event.target.value)
                                }
                                maxLength={50000}
                                required
                                rows={10}
                                className="w-full resize-y rounded-lg border border-input bg-background px-3 py-2 font-mono text-sm"
                                placeholder="<p>Hello {{ first_name }}, welcome to {{ school_name }}.</p>"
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
                            Templates are independent of SMTP settings; an
                            enabled gateway delivers messages when the
                            application sends one.
                        </p>
                    </div>

                    {templates.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-border bg-card px-6 py-10 text-center">
                            <p className="font-medium text-foreground">
                                No email templates created
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Create a template whenever reusable email
                                content is needed.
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

                                    <p className="mt-4 text-sm break-words text-foreground">
                                        {template.subject}
                                    </p>
                                    <p className="mt-2 line-clamp-4 text-sm break-words whitespace-pre-wrap text-muted-foreground">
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
                                            className="inline-flex items-center gap-1.5 rounded-lg border border-destructive/30 px-3 py-1.5 text-sm font-medium text-destructive hover:bg-destructive/10"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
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
