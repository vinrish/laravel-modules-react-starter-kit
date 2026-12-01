import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowUpRight,
    ClipboardList,
    Clock3,
    Filter,
    History,
    UserRound,
} from 'lucide-react';
import type { ChangeEvent } from 'react';
import AppLayout from '@/Layouts/AppLayout';

interface AuditActor {
    name: string;
    type: string;
}

interface AuditChanges {
    attributes?: Record<string, unknown>;
    old?: Record<string, unknown>;
}

interface AuditActivity {
    id: number;
    log_name: string | null;
    description: string;
    event: string | null;
    subject_type: string | null;
    subject_id: string | null;
    causer: AuditActor | null;
    attribute_changes: AuditChanges;
    created_at: string | null;
}

interface PaginatedActivities {
    data: AuditActivity[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
}

interface IndexProps {
    activities: PaginatedActivities;
    filters: {
        event: string;
    };
}

const eventStyles: Record<string, string> = {
    created:
        'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300',
    updated:
        'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950/50 dark:text-sky-300',
    deleted:
        'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300',
    restored:
        'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900 dark:bg-violet-950/50 dark:text-violet-300',
};

function displayValue(value: unknown): string {
    if (value === null || value === undefined || value === '') {
        return 'Empty';
    }

    if (typeof value === 'object') {
        try {
            return JSON.stringify(value) ?? 'Empty';
        } catch {
            return 'Unable to display value';
        }
    }

    if (
        typeof value === 'string' ||
        typeof value === 'number' ||
        typeof value === 'boolean' ||
        typeof value === 'bigint'
    ) {
        return String(value);
    }

    if (typeof value === 'symbol') {
        return value.toString();
    }

    return 'Unable to display value';
}

function subjectName(subjectType: string | null): string {
    if (!subjectType) {
        return 'System event';
    }

    return subjectType.split('\\').at(-1) ?? subjectType;
}

function activityDetailsUrl(
    activityId: number,
    event: string,
    page: number,
): string {
    const query = new URLSearchParams({ page: String(page) });

    if (event) {
        query.set('event', event);
    }

    return `/admin/audit-trails/${activityId}?${query.toString()}`;
}

function ActivityCard({
    activity,
    detailsUrl,
}: {
    activity: AuditActivity;
    detailsUrl: string;
}) {
    const oldValues = activity.attribute_changes.old ?? {};
    const newValues = activity.attribute_changes.attributes ?? {};
    const changedKeys = [
        ...new Set([...Object.keys(oldValues), ...Object.keys(newValues)]),
    ];
    const event = activity.event ?? 'activity';

    return (
        <article className="relative overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs transition-shadow hover:shadow-sm dark:border-gray-800 dark:bg-[#161615]">
            <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6 dark:border-gray-800">
                <div className="flex min-w-0 items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f9322c]/10 text-[#f9322c]">
                        <ClipboardList className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                            <span
                                className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wide uppercase ${eventStyles[event] ?? 'border-gray-200 bg-gray-50 text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'}`}
                            >
                                {event}
                            </span>
                            <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                {activity.description}
                            </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
                            <span className="inline-flex items-center gap-1.5">
                                <UserRound
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                />
                                {activity.causer?.name ??
                                    'Deleted user or system action'}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                                {subjectName(activity.subject_type)}
                                {activity.subject_id
                                    ? ` #${activity.subject_id}`
                                    : ''}
                            </span>
                        </div>
                    </div>
                </div>
                <time
                    className="inline-flex shrink-0 items-center gap-1.5 text-xs text-gray-500 sm:pt-1 dark:text-gray-400"
                    dateTime={activity.created_at ?? undefined}
                >
                    <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                    {activity.created_at
                        ? new Date(activity.created_at).toLocaleString()
                        : 'Unknown time'}
                </time>
            </div>

            <div className="p-5 sm:p-6">
                {changedKeys.length > 0 ? (
                    <div className="space-y-3">
                        <div className="grid grid-cols-[minmax(5rem,0.7fr)_minmax(0,1fr)_auto_minmax(0,1fr)] gap-3 px-3 text-[10px] font-semibold tracking-wider text-gray-400 uppercase sm:grid-cols-[minmax(7rem,0.8fr)_minmax(0,1fr)_auto_minmax(0,1fr)]">
                            <span>Field</span>
                            <span>Previous value</span>
                            <span aria-hidden="true" />
                            <span>New value</span>
                        </div>
                        <dl className="space-y-2">
                            {changedKeys.map((key) => (
                                <div
                                    key={key}
                                    className="grid grid-cols-[minmax(5rem,0.7fr)_minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-3 rounded-xl bg-gray-50 px-3 py-3 text-xs sm:grid-cols-[minmax(7rem,0.8fr)_minmax(0,1fr)_auto_minmax(0,1fr)] dark:bg-gray-900/70"
                                >
                                    <dt className="font-medium break-words text-gray-700 dark:text-gray-300">
                                        {key.replaceAll('_', ' ')}
                                    </dt>
                                    <dd className="min-w-0 break-words text-gray-500 dark:text-gray-400">
                                        {key in oldValues
                                            ? displayValue(oldValues[key])
                                            : 'Not set'}
                                    </dd>
                                    <span
                                        className="pt-0.5 text-gray-300 dark:text-gray-600"
                                        aria-hidden="true"
                                    >
                                        →
                                    </span>
                                    <dd className="min-w-0 font-medium break-words text-gray-900 dark:text-gray-100">
                                        {key in newValues
                                            ? displayValue(newValues[key])
                                            : 'Removed'}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                ) : (
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        No tracked field changes were recorded for this event.
                    </p>
                )}
            </div>

            <div className="flex justify-end border-t border-gray-100 px-5 py-3 sm:px-6 dark:border-gray-800">
                <Link
                    href={detailsUrl}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-[#d82a24] transition-colors hover:bg-[#f9322c]/10 dark:text-rose-300"
                >
                    View full record
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
            </div>
        </article>
    );
}

export default function Index({ activities, filters }: IndexProps) {
    const handleEventChange = (event: ChangeEvent<HTMLSelectElement>) => {
        router.get(
            '/admin/audit-trails',
            {
                event:
                    event.target.value === 'all'
                        ? undefined
                        : event.target.value,
            },
            { preserveScroll: true, replace: true },
        );
    };

    return (
        <AppLayout
            title="Audit Trails"
            subtitle="Review a permanent history of important changes across your system."
            breadcrumbs={[{ label: 'Admin' }, { label: 'Audit Trails' }]}
        >
            <Head title="Audit Trails" />

            <div className="space-y-6">
                <section className="relative overflow-hidden rounded-2xl border border-gray-200 bg-gradient-to-br from-white via-white to-rose-50 p-5 shadow-xs sm:p-7 dark:border-gray-800 dark:from-[#161615] dark:via-[#161615] dark:to-rose-950/20">
                    <div className="absolute -top-14 -right-10 h-48 w-48 rounded-full bg-[#f9322c]/5 blur-3xl" />
                    <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                        <div className="max-w-2xl space-y-3">
                            <div className="inline-flex items-center gap-2 rounded-full bg-[#f9322c]/10 px-3 py-1.5 text-xs font-semibold text-[#d82a24] dark:text-rose-300">
                                <History
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                />
                                Retained activity history
                            </div>
                            <p className="text-sm leading-6 text-gray-600 dark:text-gray-300">
                                Every entry keeps its original before-and-after
                                values for reference. History starts when audit
                                logging is enabled; older changes are not
                                backfilled.
                            </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-3 rounded-xl border border-gray-200 bg-white/80 px-4 py-3 dark:border-gray-700 dark:bg-gray-900/70">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                                <ClipboardList
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </div>
                            <div>
                                <p className="text-xl leading-none font-bold text-gray-900 dark:text-white">
                                    {activities.total.toLocaleString()}
                                </p>
                                <p className="mt-1 text-[11px] text-gray-500 dark:text-gray-400">
                                    recorded events
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                            Recent activity
                        </h2>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            {activities.total === 0
                                ? 'No matching activity has been recorded.'
                                : `Showing ${activities.data.length} of ${activities.total.toLocaleString()} events`}
                        </p>
                    </div>
                    <label className="flex w-full items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-600 shadow-xs sm:w-auto dark:border-gray-700 dark:bg-[#161615] dark:text-gray-300">
                        <Filter
                            className="h-4 w-4 text-gray-400"
                            aria-hidden="true"
                        />
                        <span className="sr-only">Filter by event</span>
                        <select
                            value={filters.event || 'all'}
                            onChange={handleEventChange}
                            className="w-full bg-transparent text-sm outline-none sm:w-40"
                            aria-label="Filter by event"
                        >
                            <option value="all">All events</option>
                            <option value="created">Created</option>
                            <option value="updated">Updated</option>
                            <option value="deleted">Deleted</option>
                            <option value="restored">Restored</option>
                        </select>
                    </label>
                </section>

                {activities.data.length > 0 ? (
                    <div className="space-y-4">
                        {activities.data.map((activity) => (
                            <ActivityCard
                                key={activity.id}
                                activity={activity}
                                detailsUrl={activityDetailsUrl(
                                    activity.id,
                                    filters.event,
                                    activities.current_page,
                                )}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center dark:border-gray-700 dark:bg-[#161615]">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                            <History className="h-6 w-6" aria-hidden="true" />
                        </div>
                        <h3 className="mt-4 text-sm font-semibold text-gray-900 dark:text-white">
                            Nothing to show yet
                        </h3>
                        <p className="mx-auto mt-1 max-w-md text-sm text-gray-500 dark:text-gray-400">
                            New account, settings, and IP allowlist changes will
                            appear here as they happen.
                        </p>
                    </div>
                )}

                {activities.last_page > 1 && (
                    <nav
                        className="flex items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3 dark:border-gray-800 dark:bg-[#161615]"
                        aria-label="Audit trail pagination"
                    >
                        {activities.prev_page_url ? (
                            <Link
                                href={activities.prev_page_url}
                                className="rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                            >
                                Previous
                            </Link>
                        ) : (
                            <span className="px-3 py-2 text-sm text-gray-400">
                                Previous
                            </span>
                        )}
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                            Page {activities.current_page} of{' '}
                            {activities.last_page}
                        </span>
                        {activities.next_page_url ? (
                            <Link
                                href={activities.next_page_url}
                                className="rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                            >
                                Next
                            </Link>
                        ) : (
                            <span className="px-3 py-2 text-sm text-gray-400">
                                Next
                            </span>
                        )}
                    </nav>
                )}
            </div>
        </AppLayout>
    );
}
