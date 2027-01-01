import { useState, type FormEvent } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import { dashboard } from '@/routes/admin';
import {
    destroy as destroyEmailGateway,
    store as storeEmailGateway,
    update as updateEmailGateway,
} from '@/routes/admin/communications/email-gateways';
import { ArrowLeft, CheckCircle, Mail, Plus, Trash2 } from 'lucide-react';

interface EmailGateway {
    id: number | string;
    name: string;
    host: string;
    port: number;
    encryption: string;
    username: string | null;
    fromAddress: string;
    fromName: string;
    enabled: boolean;
    default: boolean;
    passwordConfigured: boolean;
}

interface EncryptionMethod {
    value: string;
    label: string;
}

interface GatewayFormData {
    name: string;
    host: string;
    port: number;
    encryption: string;
    username: string;
    password: string;
    from_address: string;
    from_name: string;
    is_enabled: boolean;
    is_default: boolean;
}

interface IndexProps {
    emailGateways: EmailGateway[];
    encryptionMethods: EncryptionMethod[];
}

function emptyGatewayForm(isDefault = false): GatewayFormData {
    return {
        name: '',
        host: '',
        port: 587,
        encryption: 'starttls',
        username: '',
        password: '',
        from_address: '',
        from_name: '',
        is_enabled: true,
        is_default: isDefault,
    };
}

export default function Index({
    emailGateways,
    encryptionMethods,
}: IndexProps) {
    const [editingGatewayId, setEditingGatewayId] = useState<
        number | string | null
    >(null);
    const form = useForm<GatewayFormData>(
        emptyGatewayForm(emailGateways.length === 0),
    );

    function resetEditor(): void {
        setEditingGatewayId(null);
        form.clearErrors();
        form.setData(emptyGatewayForm());
    }

    function editGateway(gateway: EmailGateway): void {
        setEditingGatewayId(gateway.id);
        form.clearErrors();
        form.setData({
            name: gateway.name,
            host: gateway.host,
            port: gateway.port,
            encryption: gateway.encryption,
            username: gateway.username ?? '',
            password: '',
            from_address: gateway.fromAddress,
            from_name: gateway.fromName,
            is_enabled: gateway.enabled,
            is_default: gateway.default,
        });
    }

    function submitForm(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();

        if (editingGatewayId === null) {
            form.post(storeEmailGateway.url(), {
                preserveScroll: true,
                onSuccess: resetEditor,
            });

            return;
        }

        form.put(updateEmailGateway.url(editingGatewayId), {
            preserveScroll: true,
            onSuccess: resetEditor,
        });
    }

    function removeGateway(gateway: EmailGateway): void {
        if (!window.confirm(`Remove the ${gateway.name} email gateway?`)) {
            return;
        }

        router.delete(destroyEmailGateway.url(gateway.id), {
            preserveScroll: true,
        });
    }

    return (
        <AppLayout
            title="Email Gateways"
            subtitle="Configure the SMTP servers used to send application email."
            breadcrumbs={[
                { label: 'Admin', href: dashboard.url() },
                { label: 'Communications' },
                { label: 'Email Gateways' },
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
            <Head title="Email Gateways" />

            <div className="mx-auto max-w-6xl space-y-6">
                <section className="rounded-xl border border-border bg-card p-5 shadow-xs sm:p-7">
                    <div className="mb-6 flex items-start gap-3">
                        <div className="rounded-lg bg-primary/10 p-2 text-primary">
                            <Mail className="h-5 w-5" />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-foreground">
                                {editingGatewayId === null
                                    ? 'Add an email gateway'
                                    : 'Edit email gateway'}
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                SMTP passwords are encrypted at rest and never
                                sent back to this page. Leave the password blank
                                while editing to keep the saved value.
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
                                    placeholder="e.g. Primary SMTP"
                                />
                                {form.errors.name && (
                                    <span className="block text-xs text-destructive">
                                        {form.errors.name}
                                    </span>
                                )}
                            </label>

                            <label className="space-y-1.5 text-sm font-medium text-foreground">
                                SMTP host
                                <input
                                    value={form.data.host}
                                    onChange={(event) =>
                                        form.setData('host', event.target.value)
                                    }
                                    maxLength={255}
                                    required
                                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                                    placeholder="smtp.example.com"
                                />
                                {form.errors.host && (
                                    <span className="block text-xs text-destructive">
                                        {form.errors.host}
                                    </span>
                                )}
                            </label>

                            <label className="space-y-1.5 text-sm font-medium text-foreground">
                                Port
                                <input
                                    type="number"
                                    min={1}
                                    max={65535}
                                    value={form.data.port}
                                    onChange={(event) =>
                                        form.setData(
                                            'port',
                                            Number(event.target.value),
                                        )
                                    }
                                    required
                                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                                />
                                {form.errors.port && (
                                    <span className="block text-xs text-destructive">
                                        {form.errors.port}
                                    </span>
                                )}
                            </label>

                            <label className="space-y-1.5 text-sm font-medium text-foreground">
                                Encryption
                                <select
                                    value={form.data.encryption}
                                    onChange={(event) =>
                                        form.setData(
                                            'encryption',
                                            event.target.value,
                                        )
                                    }
                                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                                >
                                    {encryptionMethods.map((method) => (
                                        <option
                                            key={method.value}
                                            value={method.value}
                                        >
                                            {method.label}
                                        </option>
                                    ))}
                                </select>
                                {form.errors.encryption && (
                                    <span className="block text-xs text-destructive">
                                        {form.errors.encryption}
                                    </span>
                                )}
                            </label>

                            <label className="space-y-1.5 text-sm font-medium text-foreground">
                                SMTP username
                                <input
                                    value={form.data.username}
                                    onChange={(event) =>
                                        form.setData(
                                            'username',
                                            event.target.value,
                                        )
                                    }
                                    maxLength={255}
                                    autoComplete="off"
                                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                                    placeholder="Optional"
                                />
                                {form.errors.username && (
                                    <span className="block text-xs text-destructive">
                                        {form.errors.username}
                                    </span>
                                )}
                            </label>

                            <label className="space-y-1.5 text-sm font-medium text-foreground">
                                SMTP password
                                <input
                                    type="password"
                                    value={form.data.password}
                                    onChange={(event) =>
                                        form.setData(
                                            'password',
                                            event.target.value,
                                        )
                                    }
                                    maxLength={1024}
                                    autoComplete="new-password"
                                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                                    placeholder={
                                        editingGatewayId === null
                                            ? 'Optional'
                                            : 'Leave blank to keep current password'
                                    }
                                />
                                {form.errors.password && (
                                    <span className="block text-xs text-destructive">
                                        {form.errors.password}
                                    </span>
                                )}
                            </label>

                            <label className="space-y-1.5 text-sm font-medium text-foreground">
                                Sender email address
                                <input
                                    type="email"
                                    value={form.data.from_address}
                                    onChange={(event) =>
                                        form.setData(
                                            'from_address',
                                            event.target.value,
                                        )
                                    }
                                    maxLength={255}
                                    required
                                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                                    placeholder="notifications@example.com"
                                />
                                {form.errors.from_address && (
                                    <span className="block text-xs text-destructive">
                                        {form.errors.from_address}
                                    </span>
                                )}
                            </label>

                            <label className="space-y-1.5 text-sm font-medium text-foreground">
                                Sender name
                                <input
                                    value={form.data.from_name}
                                    onChange={(event) =>
                                        form.setData(
                                            'from_name',
                                            event.target.value,
                                        )
                                    }
                                    maxLength={255}
                                    required
                                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                                    placeholder="Example Notifications"
                                />
                                {form.errors.from_name && (
                                    <span className="block text-xs text-destructive">
                                        {form.errors.from_name}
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
                                Use as default email gateway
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
                            The enabled default gateway is used when application
                            code does not select a named SMTP configuration.
                        </p>
                    </div>

                    {emailGateways.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-border bg-card px-6 py-10 text-center">
                            <p className="font-medium text-foreground">
                                No email gateways configured
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Add an SMTP server to enable application email
                                delivery.
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2">
                            {emailGateways.map((gateway) => (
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
                                                {gateway.host}:{gateway.port} ·{' '}
                                                {encryptionMethods.find(
                                                    (method) =>
                                                        method.value ===
                                                        gateway.encryption,
                                                )?.label ?? gateway.encryption}
                                            </p>
                                        </div>
                                        {gateway.default && (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                                                <CheckCircle className="h-3.5 w-3.5" />
                                                Default
                                            </span>
                                        )}
                                    </div>

                                    <dl className="mt-4 space-y-1.5 text-sm">
                                        <div className="flex gap-2">
                                            <dt className="text-muted-foreground">
                                                Sender:
                                            </dt>
                                            <dd className="text-foreground">
                                                {gateway.fromName} &lt;
                                                {gateway.fromAddress}&gt;
                                            </dd>
                                        </div>
                                        <div className="flex gap-2">
                                            <dt className="text-muted-foreground">
                                                Authentication:
                                            </dt>
                                            <dd className="text-foreground">
                                                {gateway.username
                                                    ? `Configured (${gateway.username})`
                                                    : 'Not configured'}
                                            </dd>
                                        </div>
                                        <div className="flex gap-2">
                                            <dt className="text-muted-foreground">
                                                Status:
                                            </dt>
                                            <dd
                                                className={
                                                    gateway.enabled
                                                        ? 'text-emerald-600'
                                                        : 'text-muted-foreground'
                                                }
                                            >
                                                {gateway.enabled
                                                    ? 'Enabled'
                                                    : 'Disabled'}
                                            </dd>
                                        </div>
                                    </dl>

                                    <div className="mt-5 flex gap-2">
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
