import { Head, Link, useForm, usePoll } from '@inertiajs/react';
import type { FormEvent } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import { dashboard } from '@/routes/admin';
import { reply as replyToEmailConversation } from '@/routes/admin/communications/email-inbox';
import { ArrowLeft, Mail, Send } from 'lucide-react';

interface EmailConversation {
    key: string;
    gatewayId: number | null;
    gatewayName: string;
    canReply: boolean;
    contactEmail: string;
    contactName: string | null;
    subject: string;
    preview: string;
    lastMessageAt: string | null;
    url: string;
}

interface EmailMessage {
    id: string;
    direction: 'inbound' | 'outbound';
    subject: string;
    text: string;
    messageAt: string | null;
}

interface EmailGateway {
    id: number;
    name: string;
    enabled: boolean;
    fromAddress: string;
    webhookUrl: string;
}

interface ReplyFormData {
    gateway_id: number;
    contact_email: string;
    message: string;
}

interface IndexProps {
    conversations: EmailConversation[];
    selectedConversation: EmailConversation | null;
    messages: EmailMessage[];
    gateways: EmailGateway[];
}

function formatMessageTime(value: string | null): string {
    if (!value) {
        return '';
    }

    const date = new Date(value);

    return Number.isNaN(date.getTime()) ? '' : date.toLocaleString();
}

export default function Index({
    conversations,
    selectedConversation,
    messages,
    gateways,
}: IndexProps) {
    const form = useForm<ReplyFormData>({
        gateway_id: selectedConversation?.gatewayId ?? 0,
        contact_email: selectedConversation?.contactEmail ?? '',
        message: '',
    });

    usePoll(15000, {
        only: ['conversations', 'selectedConversation', 'messages'],
    });

    function submitReply(event: FormEvent<HTMLFormElement>): void {
        event.preventDefault();

        if (
            !selectedConversation?.canReply ||
            selectedConversation.gatewayId === null
        ) {
            return;
        }

        form.transform((data) => ({
            ...data,
            gateway_id: selectedConversation.gatewayId as number,
            contact_email: selectedConversation.contactEmail,
        }));
        form.post(replyToEmailConversation.url(), {
            preserveScroll: true,
            onSuccess: () => form.reset('message'),
        });
    }

    return (
        <AppLayout
            title="Email Inbox"
            subtitle="Review inbound email and reply through your configured SMTP gateways."
            breadcrumbs={[
                { label: 'Admin', href: dashboard.url() },
                { label: 'Communications' },
                { label: 'Email Inbox' },
            ]}
            action={
                <Link
                    href={dashboard.url()}
                    className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Dashboard
                </Link>
            }
        >
            <Head title="Email Inbox" />

            <section className="mb-5 rounded-xl border border-border bg-card p-4 shadow-sm">
                <h2 className="font-semibold text-foreground">
                    Connect inbound email
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                    Configure an inbound email provider or parser to POST its
                    messages to the matching gateway URL. The callback accepts
                    common `from`, `subject`, `text`, and `message_id` fields,
                    including Postmark and SendGrid-style field names.
                </p>
                {gateways.length === 0 ? (
                    <p className="mt-3 text-sm text-muted-foreground">
                        Add an email gateway before setting up inbound email.
                    </p>
                ) : (
                    <div className="mt-3 grid gap-3 lg:grid-cols-2">
                        {gateways.map((gateway) => (
                            <div
                                key={gateway.id}
                                className="rounded-lg border border-border p-3"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <p className="text-sm font-semibold text-foreground">
                                        {gateway.name}
                                    </p>
                                    <span
                                        className={`text-xs ${gateway.enabled ? 'text-emerald-700 dark:text-emerald-400' : 'text-muted-foreground'}`}
                                    >
                                        {gateway.enabled
                                            ? 'Enabled'
                                            : 'Disabled'}
                                    </span>
                                </div>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    Outbound from address: {gateway.fromAddress}
                                </p>
                                <code className="mt-2 block rounded bg-muted px-2 py-1.5 text-xs break-all text-foreground">
                                    {gateway.webhookUrl}
                                </code>
                            </div>
                        ))}
                    </div>
                )}
                <p className="mt-3 text-xs text-muted-foreground">
                    Keep callback URLs private. They contain gateway-specific
                    authentication tokens; rotate your application key if a URL
                    is exposed.
                </p>
            </section>

            <section className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
                <div className="grid min-h-[620px] lg:grid-cols-[320px_minmax(0,1fr)]">
                    <aside className="min-w-0 border-b border-border lg:border-r lg:border-b-0">
                        <div className="flex items-center justify-between border-b border-border px-4 py-4">
                            <div>
                                <h2 className="font-semibold text-foreground">
                                    Conversations
                                </h2>
                                <p className="text-xs text-muted-foreground">
                                    {conversations.length} recent threads
                                </p>
                            </div>
                            <Mail className="h-5 w-5 text-muted-foreground" />
                        </div>

                        {conversations.length === 0 ? (
                            <div className="px-5 py-12 text-center">
                                <Mail className="mx-auto mb-3 h-8 w-8 text-muted-foreground/60" />
                                <p className="font-medium text-foreground">
                                    No conversations yet
                                </p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Inbound and sent emails will appear here.
                                </p>
                            </div>
                        ) : (
                            <nav
                                aria-label="Email conversations"
                                className="max-h-[420px] overflow-y-auto lg:max-h-[620px]"
                            >
                                {conversations.map((conversation) => {
                                    const isSelected =
                                        selectedConversation?.key ===
                                        conversation.key;

                                    return (
                                        <Link
                                            key={conversation.key}
                                            href={conversation.url}
                                            className={`flex gap-3 border-b border-border/70 px-4 py-3 transition-colors hover:bg-muted/70 ${isSelected ? 'bg-muted' : 'bg-card'}`}
                                        >
                                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                                                {(
                                                    conversation.contactName ??
                                                    conversation.contactEmail
                                                )
                                                    .slice(0, 1)
                                                    .toUpperCase()}
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="flex items-center justify-between gap-2">
                                                    <span className="truncate text-sm font-semibold text-foreground">
                                                        {conversation.contactName ??
                                                            conversation.contactEmail}
                                                    </span>
                                                    <span className="shrink-0 text-[11px] text-muted-foreground">
                                                        {formatMessageTime(
                                                            conversation.lastMessageAt,
                                                        )}
                                                    </span>
                                                </span>
                                                <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                                                    {conversation.subject ||
                                                        conversation.preview}
                                                </span>
                                                <span className="mt-1 block truncate text-[11px] text-muted-foreground/80">
                                                    {conversation.gatewayName} ·{' '}
                                                    {conversation.contactEmail}
                                                </span>
                                            </span>
                                        </Link>
                                    );
                                })}
                            </nav>
                        )}
                    </aside>

                    <main className="flex min-w-0 flex-col">
                        {selectedConversation === null ? (
                            <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
                                <Mail className="mb-4 h-10 w-10 text-muted-foreground/50" />
                                <h2 className="text-lg font-semibold text-foreground">
                                    Choose a conversation
                                </h2>
                                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                                    Select a thread to review messages and
                                    reply.
                                </p>
                            </div>
                        ) : (
                            <>
                                <header className="border-b border-border px-4 py-4 sm:px-6">
                                    <h2 className="truncate font-semibold text-foreground">
                                        {selectedConversation.contactName ??
                                            selectedConversation.contactEmail}
                                    </h2>
                                    <p className="truncate text-xs text-muted-foreground">
                                        {selectedConversation.contactEmail} ·{' '}
                                        {selectedConversation.gatewayName}
                                    </p>
                                </header>

                                <div
                                    aria-live="polite"
                                    className="flex flex-1 flex-col gap-3 overflow-y-auto bg-muted/20 px-4 py-5 sm:px-6"
                                >
                                    {messages.length === 0 ? (
                                        <p className="m-auto text-sm text-muted-foreground">
                                            No messages in this conversation.
                                        </p>
                                    ) : (
                                        messages.map((message) => {
                                            const isOutbound =
                                                message.direction ===
                                                'outbound';

                                            return (
                                                <div
                                                    key={message.id}
                                                    className={`flex ${isOutbound ? 'justify-end' : 'justify-start'}`}
                                                >
                                                    <div
                                                        className={`max-w-[88%] rounded-2xl px-4 py-2.5 shadow-sm sm:max-w-[75%] ${isOutbound ? 'rounded-br-md bg-primary text-primary-foreground' : 'rounded-bl-md border border-border bg-card text-foreground'}`}
                                                    >
                                                        {message.subject && (
                                                            <p className="mb-1 text-xs font-semibold">
                                                                {
                                                                    message.subject
                                                                }
                                                            </p>
                                                        )}
                                                        <p className="text-sm break-words whitespace-pre-wrap">
                                                            {message.text}
                                                        </p>
                                                        <p
                                                            className={`mt-1 text-right text-[10px] ${isOutbound ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}
                                                        >
                                                            {formatMessageTime(
                                                                message.messageAt,
                                                            )}
                                                        </p>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>

                                <form
                                    onSubmit={submitReply}
                                    className="border-t border-border bg-card p-4 sm:px-6"
                                >
                                    {!selectedConversation.canReply && (
                                        <p className="mb-2 text-sm text-amber-700 dark:text-amber-400">
                                            Enable this email gateway to reply.
                                        </p>
                                    )}
                                    <label
                                        htmlFor="email-reply"
                                        className="sr-only"
                                    >
                                        Reply email
                                    </label>
                                    <div className="flex items-end gap-3">
                                        <textarea
                                            id="email-reply"
                                            value={form.data.message}
                                            onChange={(event) =>
                                                form.setData(
                                                    'message',
                                                    event.target.value,
                                                )
                                            }
                                            maxLength={50000}
                                            rows={3}
                                            placeholder="Write an email reply..."
                                            disabled={
                                                !selectedConversation.canReply ||
                                                form.processing
                                            }
                                            className="min-h-12 flex-1 resize-y rounded-lg border border-input bg-background px-3 py-2.5 text-sm text-foreground shadow-sm transition outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
                                        />
                                        <button
                                            type="submit"
                                            disabled={
                                                !selectedConversation.canReply ||
                                                form.processing ||
                                                form.data.message.trim() === ''
                                            }
                                            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            <Send className="h-4 w-4" />
                                            <span className="hidden sm:inline">
                                                {form.processing
                                                    ? 'Sending...'
                                                    : 'Send'}
                                            </span>
                                        </button>
                                    </div>
                                    {form.errors.message && (
                                        <p className="mt-2 text-sm text-destructive">
                                            {form.errors.message}
                                        </p>
                                    )}
                                    <p className="mt-2 text-xs text-muted-foreground">
                                        Replies are sent through{' '}
                                        {selectedConversation.gatewayName}.
                                    </p>
                                </form>
                            </>
                        )}
                    </main>
                </div>
            </section>
        </AppLayout>
    );
}
