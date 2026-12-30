import { Head, router, useForm } from '@inertiajs/react';
import {
    AlertTriangle,
    Boxes,
    Check,
    LoaderCircle,
    Package,
    Trash2,
    Upload,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import {
    destroy as uninstallModule,
    install as installModule,
    status as updateModuleStatus,
} from '@/routes/admin/modules';
import type { ManagedModule } from '@/types';

interface IndexProps {
    modules: ManagedModule[];
}

export default function Index({ modules }: IndexProps) {
    const form = useForm<{ module: File | null }>({ module: null });
    const [fileInputKey, setFileInputKey] = useState(0);

    const submitModule = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        form.submit(installModule(), {
            forceFormData: true,
            onSuccess: () => {
                form.reset();
                setFileInputKey((key) => key + 1);
            },
        });
    };

    const toggleModule = (module: ManagedModule): void => {
        router.patch(
            updateModuleStatus.url({ module: module.name }),
            { enabled: !module.enabled },
            { preserveScroll: true },
        );
    };

    const removeModule = (module: ManagedModule): void => {
        if (module.protected) {
            return;
        }

        if (
            window.confirm(
                `Permanently uninstall ${module.name}? Its module files will be removed, but database tables and data will be retained. This cannot be undone.`,
            )
        ) {
            router.delete(uninstallModule.url({ module: module.name }), {
                preserveScroll: true,
            });
        }
    };

    return (
        <AppLayout
            title="Modules"
            subtitle="Install trusted modules and control which ones are active."
            breadcrumbs={[{ label: 'Admin' }, { label: 'Modules' }]}
        >
            <Head title="Module manager" />

            <div className="mx-auto max-w-6xl space-y-8">
                <section className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
                    <div className="flex items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                            <Upload className="h-6 w-6" />
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold text-foreground">
                                Install a module
                            </h2>
                            <p className="mt-1 text-sm leading-6 text-muted-foreground">
                                Choose a ZIP containing one top-level module
                                folder and its{' '}
                                <code className="rounded bg-muted px-1">
                                    module.json
                                </code>{' '}
                                manifest.
                            </p>
                        </div>
                    </div>

                    <div className="mt-6 flex gap-3 rounded-xl border border-amber-300/70 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
                        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
                        <p>
                            Modules contain executable PHP code. Only install
                            ZIPs from sources you trust. Composer dependencies
                            are not installed automatically; React pages need a
                            frontend rebuild, and production route caches or
                            long-running PHP workers may need refreshing.
                            Uninstalling removes module files but preserves
                            module-owned database tables and data.
                        </p>
                    </div>

                    <form onSubmit={submitModule} className="mt-6 space-y-4">
                        <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
                            <div className="space-y-2">
                                <label
                                    htmlFor="module-archive"
                                    className="text-sm font-medium text-foreground"
                                >
                                    Module ZIP file
                                </label>
                                <input
                                    key={fileInputKey}
                                    id="module-archive"
                                    type="file"
                                    accept=".zip,application/zip"
                                    onChange={(event) => {
                                        form.setData(
                                            'module',
                                            event.target.files?.[0] ?? null,
                                        );
                                        form.clearErrors('module');
                                    }}
                                    className="block w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground file:mr-4 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-2 file:text-sm file:font-medium file:text-primary-foreground"
                                    aria-describedby="module-archive-help"
                                />
                                <p
                                    id="module-archive-help"
                                    className="text-xs text-muted-foreground"
                                >
                                    ZIP files up to 50 MB (subject to PHP upload
                                    limits); extracted module size is limited to
                                    200 MB.
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Add an <code>admin_navigation</code> block
                                    with a heading and internal{' '}
                                    <code>/admin/...</code> links in{' '}
                                    <code>module.json</code> to show module
                                    pages in the sidebar.
                                </p>
                            </div>
                            <button
                                type="submit"
                                disabled={!form.data.module || form.processing}
                                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {form.processing ? (
                                    <LoaderCircle className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Package className="h-4 w-4" />
                                )}
                                Install module
                            </button>
                        </div>
                        {form.progress && (
                            <div className="space-y-1" aria-live="polite">
                                <div className="h-2 overflow-hidden rounded-full bg-muted">
                                    <div
                                        className="h-full rounded-full bg-primary transition-[width]"
                                        style={{
                                            width: `${form.progress.percentage}%`,
                                        }}
                                    />
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Uploading {form.progress.percentage}%
                                </p>
                            </div>
                        )}
                        {form.errors.module && (
                            <p
                                role="alert"
                                className="text-sm font-medium text-destructive"
                            >
                                {form.errors.module}
                            </p>
                        )}
                    </form>
                </section>

                <section className="space-y-4">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <h2 className="text-xl font-semibold text-foreground">
                                Installed modules
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {modules.length}{' '}
                                {modules.length === 1 ? 'module' : 'modules'}{' '}
                                available to this application.
                            </p>
                        </div>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground">
                            <Boxes className="h-5 w-5" />
                        </div>
                    </div>

                    {modules.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
                            <Package className="mx-auto h-8 w-8 text-muted-foreground" />
                            <p className="mt-3 font-medium text-foreground">
                                No modules found
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Install a module ZIP to get started.
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2">
                            {modules.map((module) => (
                                <article
                                    key={module.name}
                                    className="rounded-2xl border border-border bg-card p-5 shadow-sm"
                                >
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="font-semibold text-foreground">
                                                    {module.name}
                                                </h3>
                                                <span
                                                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                                                        module.enabled
                                                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
                                                            : 'bg-muted text-muted-foreground'
                                                    }`}
                                                >
                                                    {module.enabled && (
                                                        <Check className="h-3 w-3" />
                                                    )}
                                                    {module.enabled
                                                        ? 'Enabled'
                                                        : 'Disabled'}
                                                </span>
                                            </div>
                                            <p className="mt-2 min-h-10 text-sm leading-5 text-muted-foreground">
                                                {module.description ||
                                                    'No description provided.'}
                                            </p>
                                            <p className="mt-3 text-xs text-muted-foreground">
                                                {module.navigation?.items
                                                    .length ?? 0}{' '}
                                                sidebar{' '}
                                                {module.navigation?.items
                                                    .length === 1
                                                    ? 'link'
                                                    : 'links'}
                                            </p>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    toggleModule(module)
                                                }
                                                disabled={module.protected}
                                                className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                                                aria-label={`${module.enabled ? 'Disable' : 'Enable'} ${module.name}`}
                                                title={
                                                    module.protected
                                                        ? 'Core modules cannot be disabled'
                                                        : undefined
                                                }
                                            >
                                                {module.enabled
                                                    ? 'Disable'
                                                    : 'Enable'}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    removeModule(module)
                                                }
                                                disabled={module.protected}
                                                className="inline-flex items-center gap-2 rounded-lg border border-destructive/40 px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-50"
                                                aria-label={`Uninstall ${module.name}`}
                                                title={
                                                    module.protected
                                                        ? 'Core modules cannot be uninstalled'
                                                        : undefined
                                                }
                                            >
                                                <Trash2 className="h-4 w-4" />
                                                Uninstall
                                            </button>
                                        </div>
                                    </div>
                                    {module.protected && (
                                        <p className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">
                                            Required by the application and
                                            cannot be disabled or removed.
                                        </p>
                                    )}
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </AppLayout>
    );
}
