import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    ClipboardList,
    Clock3,
    UserRound,
} from 'lucide-react';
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

interface ShowProps {
    activity: AuditActivity;
    backUrl: string;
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

export default function Show({ activity, backUrl }: ShowProps) {
    const oldValues = activity.attribute_changes.old ?? {};
    const newValues = activity.attribute_changes.attributes ?? {};
    const changedKeys = [
        ...new Set([...Object.keys(oldValues), ...Object.keys(newValues)]),
    ];
    const event = activity.event ?? 'activity';

    return (
        <AppLayout
            title="Audit Record"
            subtitle="Review the recorded details and values for this event."
            breadcrumbs={[
                { label: 'Admin' },
                { label: 'Audit Trails', href: backUrl },
                { label: `Record #${activity.id}` },
            ]}
        >
            <Head title={`Audit Record #${activity.id}`} />

            <div className="space-y-6">
                <Link
                    href={backUrl}
                    className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
                >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Back to audit trails
                </Link>

                <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs dark:border-gray-800 dark:bg-[#161615]">
                    <div className="flex flex-col gap-5 border-b border-gray-100 bg-gradient-to-br from-white via-white to-rose-50 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-7 dark:border-gray-800 dark:from-[#161615] dark:via-[#161615] dark:to-rose-950/20">
                        <div className="flex min-w-0 items-start gap-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f9322c]/10 text-[#f9322c]">
                                <ClipboardList
                                    className="h-5 w-5"
                                    aria-hidden="true"
                                />
                            </div>
                            <div className="min-w-0 space-y-3">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span
                                        className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wide uppercase ${eventStyles[event] ?? 'border-gray-200 bg-gray-50 text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'}`}
                                    >
                                        {event}
                                    </span>
                                    {activity.log_name && (
                                        <span className="rounded-full border border-gray-200 px-2.5 py-1 text-[11px] font-medium text-gray-500 dark:border-gray-700 dark:text-gray-400">
                                            {activity.log_name}
                                        </span>
                                    )}
                                </div>
                                <div>
                                    <h1 className="text-xl font-bold break-words text-gray-900 sm:text-2xl dark:text-white">
                                        {activity.description}
                                    </h1>
                                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                        Record #{activity.id}
                                    </p>
                                </div>
                            </div>
                        </div>
                        <time
                            className="inline-flex shrink-0 items-center gap-2 text-sm text-gray-500 sm:pt-1 dark:text-gray-400"
                            dateTime={activity.created_at ?? undefined}
                        >
                            <Clock3 className="h-4 w-4" aria-hidden="true" />
                            {activity.created_at
                                ? new Date(activity.created_at).toLocaleString()
                                : 'Unknown time'}
                        </time>
                    </div>

                    <dl className="grid gap-px bg-gray-100 sm:grid-cols-2 dark:bg-gray-800">
                        <div className="space-y-1 bg-white p-5 dark:bg-[#161615]">
                            <dt className="text-xs font-semibold tracking-wide text-gray-400 uppercase">
                                Actor
                            </dt>
                            <dd className="flex items-center gap-2 text-sm font-medium text-gray-800 dark:text-gray-200">
                                <UserRound
                                    className="h-4 w-4 shrink-0 text-gray-400"
                                    aria-hidden="true"
                                />
                                {activity.causer?.name ??
                                    'Deleted user or system action'}
                                {activity.causer && (
                                    <span className="text-xs font-normal text-gray-400">
                                        ({activity.causer.type})
                                    </span>
                                )}
                            </dd>
                        </div>
                        <div className="space-y-1 bg-white p-5 dark:bg-[#161615]">
                            <dt className="text-xs font-semibold tracking-wide text-gray-400 uppercase">
                                Subject
                            </dt>
                            <dd className="text-sm font-medium break-all text-gray-800 dark:text-gray-200">
                                {subjectName(activity.subject_type)}
                                {activity.subject_id
                                    ? ` #${activity.subject_id}`
                                    : ''}
                            </dd>
                        </div>
                    </dl>
                </section>

                <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs dark:border-gray-800 dark:bg-[#161615]">
                    <div className="border-b border-gray-100 px-5 py-4 sm:px-6 dark:border-gray-800">
                        <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                            Recorded changes
                        </h2>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Values captured when this event was recorded.
                        </p>
                    </div>

                    <div className="p-5 sm:p-6">
                        {changedKeys.length > 0 ? (
                            <div className="space-y-3">
                                <div className="hidden grid-cols-[minmax(7rem,0.8fr)_minmax(0,1fr)_auto_minmax(0,1fr)] gap-3 px-3 text-[10px] font-semibold tracking-wider text-gray-400 uppercase sm:grid">
                                    <span>Field</span>
                                    <span>Previous value</span>
                                    <span aria-hidden="true" />
                                    <span>New value</span>
                                </div>
                                <dl className="space-y-2">
                                    {changedKeys.map((key) => (
                                        <div
                                            key={key}
                                            className="grid gap-2 rounded-xl bg-gray-50 px-4 py-4 text-sm sm:grid-cols-[minmax(7rem,0.8fr)_minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-start sm:gap-3 sm:px-3 dark:bg-gray-900/70"
                                        >
                                            <dt className="font-semibold break-words text-gray-700 dark:text-gray-300">
                                                {key.replaceAll('_', ' ')}
                                            </dt>
                                            <dd className="min-w-0 break-words text-gray-500 dark:text-gray-400">
                                                <span className="mb-1 block text-[10px] font-semibold tracking-wide text-gray-400 uppercase sm:hidden">
                                                    Previous value
                                                </span>
                                                {key in oldValues
                                                    ? displayValue(
                                                          oldValues[key],
                                                      )
                                                    : 'Not set'}
                                            </dd>
                                            <ArrowRight
                                                className="hidden h-4 w-4 text-gray-300 sm:block dark:text-gray-600"
                                                aria-hidden="true"
                                            />
                                            <dd className="min-w-0 font-medium break-words text-gray-900 dark:text-gray-100">
                                                <span className="mb-1 block text-[10px] font-semibold tracking-wide text-gray-400 uppercase sm:hidden">
                                                    New value
                                                </span>
                                                {key in newValues
                                                    ? displayValue(
                                                          newValues[key],
                                                      )
                                                    : 'Removed'}
                                            </dd>
                                        </div>
                                    ))}
                                </dl>
                            </div>
                        ) : (
                            <div className="rounded-xl border border-dashed border-gray-300 px-5 py-10 text-center dark:border-gray-700">
                                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                    No tracked field changes
                                </p>
                                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                    This event was recorded without
                                    before-and-after values.
                                </p>
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </AppLayout>
    );
}
