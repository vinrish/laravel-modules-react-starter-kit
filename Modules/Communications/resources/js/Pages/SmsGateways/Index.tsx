import { useState, type FormEvent } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { dashboard } from '@/routes/admin';
import {
    destroy as destroySmsGateway,
    store as storeSmsGateway,
    update as updateSmsGateway,
} from '@/routes/admin/communications/sms-gateways';
import {
    ArrowLeft,
    CheckCircle,
    MessageSquareText,
    Plus,
    Trash2,
} from 'lucide-react';

interface CredentialField {
    key: string;
    label: string;
    secret: boolean;
}

interface GatewayProvider {
    value: string;
    label: string;
    credentialFields: CredentialField[];
}

interface SmsGateway {
    id: number | string;
    name: string;
    provider: string;
    enabled: boolean;
    default: boolean;
    credentialsConfigured: boolean;
}

interface GatewayFormData {
    name: string;
    provider: string;
    credentials: Record<string, string>;
    is_enabled: boolean;
    is_default: boolean;
}

interface IndexProps {
    smsGateways: SmsGateway[];
    providers: GatewayProvider[];
}

function emptyCredentials(provider?: GatewayProvider): Record<string, string> {
    return Object.fromEntries(
        (provider?.credentialFields ?? []).map((field) => [field.key, '']),
    );
}

export default function Index({ smsGateways, providers }: IndexProps) {
    const [editingGatewayId, setEditingGatewayId] = useState<
        number | string | null
    >(null);
    const form = useForm<GatewayFormData>({
        name: '',
        provider: providers[0]?.value ?? '',
        credentials: emptyCredentials(providers[0]),
        is_enabled: true,
        is_default: smsGateways.length === 0,
    });
    const activeProvider = providers.find(
        (provider) => provider.value === form.data.provider,
    );

    function resetEditor(): void {
        const provider = providers[0];

        setEditingGatewayId(null);
        form.clearErrors();
        form.setData({
            name: '',
            provider: provider?.value ?? '',
            credentials: emptyCredentials(provider),
            is_enabled: true,
            is_default: false,
        });
    }

    function editGateway(gateway: SmsGateway): void {
        const provider = providers.find(
            (option) => option.value === gateway.provider,
        );

        setEditingGatewayId(gateway.id);
        form.clearErrors();
        form.setData({
            name: gateway.name,
            provider: gateway.provider,
            credentials: emptyCredentials(provider),
            is_enabled: gateway.enabled,
            is_default: gateway.default,
        });
    }

    function submitForm(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();

        if (editingGatewayId === null) {
            form.post(storeSmsGateway.url(), {
                preserveScroll: true,
                onSuccess: resetEditor,
            });

            return;
        }

        form.put(updateSmsGateway.url(editingGatewayId), {
            preserveScroll: true,
            onSuccess: resetEditor,
        });
    }

    function removeGateway(gateway: SmsGateway): void {
        if (!window.confirm(`Remove the ${gateway.name} SMS gateway?`)) {
            return;
        }

        router.delete(destroySmsGateway.url(gateway.id), {
            preserveScroll: true,
        });
    }

    return (
        <AppLayout
            title="SMS Gateways"
            subtitle="Configure and manage the providers used to send application SMS."
            breadcrumbs={[
                { label: 'Admin', href: dashboard.url() },
                { label: 'Communications' },
                { label: 'SMS Gateways' },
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
            <Head title="SMS Gateways" />

            <div className="mx-auto max-w-6xl space-y-6">
                <section className="rounded-xl border border-border bg-card p-5 shadow-xs sm:p-7">
                    <div className="mb-6 flex items-start gap-3">
                        <div className="rounded-lg bg-primary/10 p-2 text-primary">
                            <MessageSquareText className="h-5 w-5" />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-foreground">
                                {editingGatewayId === null
                                    ? 'Add an SMS gateway'
                                    : 'Edit SMS gateway'}
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Provider credentials are encrypted at rest and
                                never sent back to this page. Leave credential
                                fields blank when editing to keep the saved
                                values.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={submitForm} className="space-y-5">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className="space-y-1.5 text-sm font-medium text-foreground">
                                Gateway name
                                <input
                                    value={form.data.name}
                                    onChange={(event) =>
                                        form.setData('name', event.target.value)
                                    }
                                    maxLength={100}
                                    required
                                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                                    placeholder="e.g. Main Talksasa account"
                                />
                                {form.errors.name && (
                                    <span className="block text-xs text-destructive">
                                        {form.errors.name}
                                    </span>
                                )}
                            </label>

                            <label className="space-y-1.5 text-sm font-medium text-foreground">
                                Provider
                                <select
                                    value={form.data.provider}
                                    onChange={(event) => {
                                        const provider = providers.find(
                                            (option) =>
                                                option.value ===
                                                event.target.value,
                                        );

                                        form.setData(
                                            'provider',
                                            event.target.value,
                                        );
                                        form.setData(
                                            'credentials',
                                            emptyCredentials(provider),
                                        );
                                    }}
                                    disabled={editingGatewayId !== null}
                                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm disabled:opacity-70"
                                >
                                    {providers.map((provider) => (
                                        <option
                                            key={provider.value}
                                            value={provider.value}
                                        >
                                            {provider.label}
                                        </option>
                                    ))}
                                </select>
                                {form.errors.provider && (
                                    <span className="block text-xs text-destructive">
                                        {form.errors.provider}
                                    </span>
                                )}
                            </label>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            {activeProvider?.credentialFields.map((field) => (
                                <label
                                    key={field.key}
                                    className="space-y-1.5 text-sm font-medium text-foreground"
                                >
                                    {field.label}
                                    <input
                                        type={
                                            field.secret ? 'password' : 'text'
                                        }
                                        value={
                                            form.data.credentials[field.key] ??
                                            ''
                                        }
                                        onChange={(event) =>
                                            form.setData('credentials', {
                                                ...form.data.credentials,
                                                [field.key]: event.target.value,
                                            })
                                        }
                                        autoComplete="off"
                                        required={editingGatewayId === null}
                                        className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                                    />
                                    {form.errors[
                                        `credentials.${field.key}`
                                    ] && (
                                        <span className="block text-xs text-destructive">
                                            {
                                                form.errors[
                                                    `credentials.${field.key}`
                                                ]
                                            }
                                        </span>
                                    )}
                                </label>
                            ))}
                        </div>

                        {form.errors.is_default && (
                            <p className="text-sm text-destructive">
                                {form.errors.is_default}
                            </p>
                        )}

                        <div className="flex flex-wrap gap-5">
                            <label className="inline-flex items-center gap-2 text-sm text-foreground">
                                <input
                                    type="checkbox"
                                    checked={form.data.is_enabled}
                                    onChange={(event) =>
                                        form.setData(
                                            'is_enabled',
                                            event.target.checked,
                                        )
                                    }
                                    className="rounded border-input"
                                />
                                Enabled
                            </label>
                            <label className="inline-flex items-center gap-2 text-sm text-foreground">
                                <input
                                    type="checkbox"
                                    checked={form.data.is_default}
                                    onChange={(event) =>
                                        form.setData(
                                            'is_default',
                                            event.target.checked,
                                        )
                                    }
                                    className="rounded border-input"
                                />
                                Use as default SMS gateway
                            </label>
                        </div>

                        <div className="flex flex-wrap gap-3">
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
                            >
                                <Plus className="h-4 w-4" />
                                {form.processing
                                    ? 'Saving…'
                                    : editingGatewayId === null
                                      ? 'Add gateway'
                                      : 'Save changes'}
                            </button>
                            {editingGatewayId !== null && (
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
                            Configured gateways
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            The default enabled gateway is used when an SMS
                            sender does not name a provider configuration.
                        </p>
                    </div>

                    {smsGateways.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-border bg-card px-6 py-10 text-center">
                            <p className="font-medium text-foreground">
                                No SMS gateways configured
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Add a Twilio, Nexmo, or Talksasa account to
                                enable SMS delivery.
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2">
                            {smsGateways.map((gateway) => (
                                <article
                                    key={gateway.id}
                                    className="rounded-xl border border-border bg-card p-5 shadow-xs"
                                >
                                    <div className="flex items-start justify-between gap-4">
                                        <div>
                                            <h3 className="font-semibold text-foreground">
                                                {gateway.name}
                                            </h3>
                                            <p className="mt-1 text-sm text-muted-foreground">
                                                {providers.find(
                                                    (provider) =>
                                                        provider.value ===
                                                        gateway.provider,
                                                )?.label ?? gateway.provider}
                                            </p>
                                        </div>
                                        {gateway.default && (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                                                <CheckCircle className="h-3.5 w-3.5" />
                                                Default
                                            </span>
                                        )}
                                    </div>

                                    <div className="mt-4 flex flex-wrap gap-2 text-xs">
                                        <span
                                            className={`rounded-full px-2.5 py-1 font-medium ${gateway.enabled ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'bg-muted text-muted-foreground'}`}
                                        >
                                            {gateway.enabled
                                                ? 'Enabled'
                                                : 'Disabled'}
                                        </span>
                                        <span className="rounded-full bg-muted px-2.5 py-1 font-medium text-muted-foreground">
                                            {gateway.credentialsConfigured
                                                ? 'Credentials saved'
                                                : 'Credentials missing'}
                                        </span>
                                    </div>

                                    <div className="mt-5 flex gap-2 border-t border-border pt-4">
                                        <button
                                            type="button"
                                            onClick={() => editGateway(gateway)}
                                            className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                removeGateway(gateway)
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
