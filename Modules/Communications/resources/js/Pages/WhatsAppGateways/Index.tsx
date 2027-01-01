import { useState, type FormEvent } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { dashboard } from '@/routes/admin';
import {
    destroy as destroyWhatsAppGateway,
    store as storeWhatsAppGateway,
    update as updateWhatsAppGateway,
} from '@/routes/admin/communications/whatsapp-gateways';
import {
    ArrowLeft,
    CheckCircle,
    MessageSquareText,
    Plus,
    Trash2,
} from 'lucide-react';

interface WhatsAppGateway {
    id: number;
    name: string;
    phoneNumberId: string;
    enabled: boolean;
    default: boolean;
    accessTokenConfigured: boolean;
    appSecretConfigured: boolean;
    webhookVerifyTokenConfigured: boolean;
}

interface GatewayFormData {
    name: string;
    phone_number_id: string;
    access_token: string;
    app_secret: string;
    webhook_verify_token: string;
    is_enabled: boolean;
    is_default: boolean;
}

interface IndexProps {
    whatsAppGateways: WhatsAppGateway[];
}

function emptyGatewayForm(isDefault = false): GatewayFormData {
    return {
        name: '',
        phone_number_id: '',
        access_token: '',
        app_secret: '',
        webhook_verify_token: '',
        is_enabled: true,
        is_default: isDefault,
    };
}

export default function Index({ whatsAppGateways }: IndexProps) {
    const [editingGatewayId, setEditingGatewayId] = useState<number | null>(
        null,
    );
    const form = useForm<GatewayFormData>(
        emptyGatewayForm(whatsAppGateways.length === 0),
    );

    function resetEditor(): void {
        setEditingGatewayId(null);
        form.clearErrors();
        form.setData(emptyGatewayForm());
    }

    function editGateway(gateway: WhatsAppGateway): void {
        setEditingGatewayId(gateway.id);
        form.clearErrors();
        form.setData({
            name: gateway.name,
            phone_number_id: gateway.phoneNumberId,
            access_token: '',
            app_secret: '',
            webhook_verify_token: '',
            is_enabled: gateway.enabled,
            is_default: gateway.default,
        });
    }

    function submitForm(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();

        if (editingGatewayId === null) {
            form.post(storeWhatsAppGateway.url(), {
                preserveScroll: true,
                onSuccess: resetEditor,
            });

            return;
        }

        form.put(updateWhatsAppGateway.url(editingGatewayId), {
            preserveScroll: true,
            onSuccess: resetEditor,
        });
    }

    function removeGateway(gateway: WhatsAppGateway): void {
        if (!window.confirm(`Remove the ${gateway.name} WhatsApp gateway?`)) {
            return;
        }

        router.delete(destroyWhatsAppGateway.url(gateway.id), {
            preserveScroll: true,
        });
    }

    return (
        <AppLayout
            title="WhatsApp Gateways"
            subtitle="Configure the Meta WhatsApp Cloud API accounts used by application messages."
            breadcrumbs={[
                { label: 'Admin', href: dashboard.url() },
                { label: 'Communications' },
                { label: 'WhatsApp Gateways' },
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
            <Head title="WhatsApp Gateways" />

            <div className="mx-auto max-w-6xl space-y-6">
                <section className="rounded-xl border border-border bg-card p-5 shadow-xs sm:p-7">
                    <div className="mb-6 flex items-start gap-3">
                        <div className="rounded-lg bg-primary/10 p-2 text-primary">
                            <MessageSquareText className="h-5 w-5" />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-foreground">
                                {editingGatewayId === null
                                    ? 'Add a WhatsApp gateway'
                                    : 'Edit WhatsApp gateway'}
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Access tokens are encrypted and never returned
                                to this page. Leave the token blank while
                                editing to keep the saved value. Free-form text
                                messages can only be sent during Meta’s 24-hour
                                customer-service window; outside it, use an
                                approved WhatsApp message template.
                            </p>
                            <p className="mt-2 text-sm text-muted-foreground">
                                Configure the Meta App Secret and a webhook
                                verification token below to receive messages at
                                <span className="mx-1 font-mono text-foreground">
                                    /webhooks/whatsapp
                                </span>
                                . Both secrets are encrypted and are never shown
                                after saving.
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
                                    placeholder="e.g. Main WhatsApp account"
                                />
                                {form.errors.name && (
                                    <span className="block text-xs text-destructive">
                                        {form.errors.name}
                                    </span>
                                )}
                            </label>

                            <label className="space-y-1.5 text-sm font-medium text-foreground">
                                Phone number ID
                                <input
                                    value={form.data.phone_number_id}
                                    onChange={(event) =>
                                        form.setData(
                                            'phone_number_id',
                                            event.target.value,
                                        )
                                    }
                                    maxLength={100}
                                    required
                                    inputMode="numeric"
                                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                                    placeholder="Meta WhatsApp phone number ID"
                                />
                                {form.errors.phone_number_id && (
                                    <span className="block text-xs text-destructive">
                                        {form.errors.phone_number_id}
                                    </span>
                                )}
                            </label>
                        </div>

                        <label className="block space-y-1.5 text-sm font-medium text-foreground">
                            Meta access token
                            <input
                                type="password"
                                value={form.data.access_token}
                                onChange={(event) =>
                                    form.setData(
                                        'access_token',
                                        event.target.value,
                                    )
                                }
                                maxLength={4096}
                                required={editingGatewayId === null}
                                autoComplete="new-password"
                                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                                placeholder={
                                    editingGatewayId === null
                                        ? 'Enter a token with whatsapp_business_messaging permission'
                                        : 'Leave blank to keep the saved token'
                                }
                            />
                            {form.errors.access_token && (
                                <span className="block text-xs text-destructive">
                                    {form.errors.access_token}
                                </span>
                            )}
                        </label>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className="space-y-1.5 text-sm font-medium text-foreground">
                                Meta App Secret
                                <input
                                    type="password"
                                    value={form.data.app_secret}
                                    onChange={(event) =>
                                        form.setData(
                                            'app_secret',
                                            event.target.value,
                                        )
                                    }
                                    maxLength={4096}
                                    autoComplete="new-password"
                                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                                    placeholder={
                                        editingGatewayId === null
                                            ? 'Required for signed webhooks'
                                            : 'Leave blank to keep the saved secret'
                                    }
                                />
                                {form.errors.app_secret && (
                                    <span className="block text-xs text-destructive">
                                        {form.errors.app_secret}
                                    </span>
                                )}
                            </label>

                            <label className="space-y-1.5 text-sm font-medium text-foreground">
                                Webhook verification token
                                <input
                                    type="password"
                                    value={form.data.webhook_verify_token}
                                    onChange={(event) =>
                                        form.setData(
                                            'webhook_verify_token',
                                            event.target.value,
                                        )
                                    }
                                    maxLength={4096}
                                    autoComplete="new-password"
                                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                                    placeholder={
                                        editingGatewayId === null
                                            ? 'Set the same token in Meta'
                                            : 'Leave blank to keep the saved token'
                                    }
                                />
                                {form.errors.webhook_verify_token && (
                                    <span className="block text-xs text-destructive">
                                        {form.errors.webhook_verify_token}
                                    </span>
                                )}
                            </label>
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
                                Use as default WhatsApp gateway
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
                            Select a default account or choose one by name when
                            sending from application code.
                        </p>
                    </div>

                    {whatsAppGateways.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center">
                            <p className="font-medium text-foreground">
                                No WhatsApp gateways configured
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Add a Meta Cloud API account to enable outbound
                                WhatsApp messages.
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-4 lg:grid-cols-2">
                            {whatsAppGateways.map((gateway) => (
                                <article
                                    key={gateway.id}
                                    className="rounded-xl border border-border bg-card p-5 shadow-xs"
                                >
                                    <div className="flex items-start justify-between gap-4">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="font-semibold text-foreground">
                                                    {gateway.name}
                                                </h3>
                                                {gateway.default && (
                                                    <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                                                        Default
                                                    </span>
                                                )}
                                                <span
                                                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${gateway.enabled ? 'bg-green-500/10 text-green-700 dark:text-green-400' : 'bg-muted text-muted-foreground'}`}
                                                >
                                                    {gateway.enabled
                                                        ? 'Enabled'
                                                        : 'Disabled'}
                                                </span>
                                            </div>
                                            <p className="mt-2 text-sm text-muted-foreground">
                                                Phone number ID:{' '}
                                                <span className="font-mono text-foreground">
                                                    {gateway.phoneNumberId}
                                                </span>
                                            </p>
                                            <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                                                <CheckCircle className="h-3.5 w-3.5 text-green-600" />
                                                {gateway.accessTokenConfigured
                                                    ? 'Access token configured'
                                                    : 'Access token missing'}
                                            </p>
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                Webhook signature:{' '}
                                                {gateway.appSecretConfigured
                                                    ? 'App secret configured'
                                                    : 'App secret missing'}
                                                {' · '}
                                                {gateway.webhookVerifyTokenConfigured
                                                    ? 'verification token configured'
                                                    : 'verification token missing'}
                                            </p>
                                        </div>

                                        <div className="flex shrink-0 gap-2">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    editGateway(gateway)
                                                }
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
