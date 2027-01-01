import { Head, Link, useForm, usePoll } from '@inertiajs/react';
import type { FormEvent } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import { dashboard } from '@/routes/admin';
import { reply as replyToWhatsAppConversation } from '@/routes/admin/communications/whatsapp-inbox';
import { ArrowLeft, MessageCircle, Send } from 'lucide-react';

interface WhatsAppConversation {
    key: string;
    gatewayId: number | null;
    gatewayName: string;
    senderId: string;
    senderName: string | null;
    preview: string;
    lastMessageAt: string | null;
    canReply: boolean;
    url: string;
}

interface WhatsAppMessage {
    id: string;
    direction: 'inbound' | 'outbound';
    type: string;
    text: string | null;
    mediaId: string | null;
    messageAt: string | null;
}

interface ReplyFormData {
    gateway_id: number;
    recipient_id: string;
    message: string;
}

interface IndexProps {
    conversations: WhatsAppConversation[];
    selectedConversation: WhatsAppConversation | null;
    messages: WhatsAppMessage[];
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
}: IndexProps) {
    const form = useForm<ReplyFormData>({
        gateway_id: selectedConversation?.gatewayId ?? 0,
        recipient_id: selectedConversation?.senderId ?? '',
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
            gateway_id: selectedConversation.gatewayId,
            recipient_id: selectedConversation.senderId,
        }));
        form.post(replyToWhatsAppConversation.url(), {
            preserveScroll: true,
            onSuccess: () => form.reset('message'),
        });
    }

    return (
        <AppLayout
            title="WhatsApp Inbox"
            subtitle="Review incoming WhatsApp messages and reply through your connected gateway."
            breadcrumbs={[
                { label: 'Admin', href: dashboard.url() },
                { label: 'Communications' },
                { label: 'WhatsApp Inbox' },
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
            <Head title="WhatsApp Inbox" />

            <section className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
                <div className="grid min-h-[680px] lg:grid-cols-[320px_minmax(0,1fr)]">
                    <aside className="min-w-0 border-b border-border lg:border-r lg:border-b-0">
                        <div className="flex items-center justify-between border-b border-border px-4 py-4">
                            <div>
                                <h2 className="font-semibold text-foreground">
                                    Conversations
                                </h2>
                                <p className="text-xs text-muted-foreground">
                                    {conversations.length} recent chats
                                </p>
                            </div>
                            <MessageCircle className="h-5 w-5 text-muted-foreground" />
                        </div>

                        {conversations.length === 0 ? (
                            <div className="px-5 py-12 text-center">
                                <MessageCircle className="mx-auto mb-3 h-8 w-8 text-muted-foreground/60" />
                                <p className="font-medium text-foreground">
                                    No conversations yet
                                </p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Incoming WhatsApp messages will appear here.
                                </p>
                            </div>
                        ) : (
                            <nav
                                aria-label="WhatsApp conversations"
                                className="max-h-[420px] overflow-y-auto lg:max-h-[680px]"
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
                                                    conversation.senderName ??
                                                    conversation.senderId
                                                )
                                                    .slice(0, 1)
                                                    .toUpperCase()}
                                            </span>
                                            <span className="min-w-0 flex-1">
                                                <span className="flex items-center justify-between gap-2">
                                                    <span className="truncate text-sm font-semibold text-foreground">
                                                        {conversation.senderName ??
                                                            conversation.senderId}
                                                    </span>
                                                    <span className="shrink-0 text-[11px] text-muted-foreground">
                                                        {formatMessageTime(
                                                            conversation.lastMessageAt,
                                                        )}
                                                    </span>
                                                </span>
                                                <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                                                    {conversation.preview}
                                                </span>
                                                <span className="mt-1 block truncate text-[11px] text-muted-foreground/80">
                                                    {conversation.gatewayName}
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
                                <MessageCircle className="mb-4 h-10 w-10 text-muted-foreground/50" />
                                <h2 className="text-lg font-semibold text-foreground">
                                    Choose a conversation
                                </h2>
                                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                                    Select a chat to view its messages and
                                    reply.
                                </p>
                            </div>
                        ) : (
                            <>
                                <header className="flex items-center gap-3 border-b border-border px-4 py-4 sm:px-6">
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                                        {(
                                            selectedConversation.senderName ??
                                            selectedConversation.senderId
                                        )
                                            .slice(0, 1)
                                            .toUpperCase()}
                                    </span>
                                    <div className="min-w-0">
                                        <h2 className="truncate font-semibold text-foreground">
                                            {selectedConversation.senderName ??
                                                selectedConversation.senderId}
                                        </h2>
                                        <p className="truncate text-xs text-muted-foreground">
                                            {selectedConversation.senderId}
                                            {' · '}
                                            {selectedConversation.gatewayName}
                                        </p>
                                    </div>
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
                                                        <p className="text-sm break-words whitespace-pre-wrap">
                                                            {message.text ??
                                                                `${message.type.charAt(0).toUpperCase()}${message.type.slice(1)} message`}
                                                        </p>
                                                        {message.mediaId && (
                                                            <p className="mt-1 text-xs break-all opacity-75">
                                                                Media ID:{' '}
                                                                {
                                                                    message.mediaId
                                                                }
                                                            </p>
                                                        )}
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
                                            This gateway is unavailable. Enable
                                            it in WhatsApp Gateways to reply.
                                        </p>
                                    )}
                                    <label
                                        htmlFor="whatsapp-reply"
                                        className="sr-only"
                                    >
                                        Reply message
                                    </label>
                                    <div className="flex items-end gap-3">
                                        <textarea
                                            id="whatsapp-reply"
                                            value={form.data.message}
                                            onChange={(event) =>
                                                form.setData(
                                                    'message',
                                                    event.target.value,
                                                )
                                            }
                                            maxLength={4096}
                                            rows={2}
                                            placeholder="Write a WhatsApp reply..."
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
