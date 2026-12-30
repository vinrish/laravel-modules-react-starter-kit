<?php

declare(strict_types=1);

namespace Modules\AuditTrails\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;
use Modules\AuditTrails\Http\Requests\IndexAuditTrailRequest;
use Modules\AuditTrails\Http\Requests\ShowAuditTrailRequest;
use Spatie\Activitylog\Models\Activity;

final readonly class AuditTrailsController
{
    public function index(IndexAuditTrailRequest $request): Response
    {
        $requestedEvent = $request->query('event');
        $event = is_string($requestedEvent)
            && in_array($requestedEvent, ['created', 'updated', 'deleted', 'restored'], true)
            ? $requestedEvent
            : '';

        $query = Activity::query()->with('causer');

        if ($event !== '') {
            $query->where('event', $event);
        }

        $activities = $query->latest()
            ->orderByDesc('id')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Activity $activity): array => $this->serializeActivity($activity));

        return Inertia::render('AuditTrails/Index', [
            'activities' => $activities,
            'filters' => ['event' => $event],
        ]);
    }

    public function show(ShowAuditTrailRequest $request, Activity $activity): Response
    {
        $activity->load('causer');

        $requestedEvent = $request->query('event');
        $event = is_string($requestedEvent)
            && in_array($requestedEvent, ['created', 'updated', 'deleted', 'restored'], true)
            ? $requestedEvent
            : '';
        $requestedPage = $request->query('page');
        $page = is_string($requestedPage)
            ? filter_var($requestedPage, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]])
            : false;

        $backParameters = [];

        if ($event !== '') {
            $backParameters['event'] = $event;
        }

        if (is_int($page)) {
            $backParameters['page'] = $page;
        }

        return Inertia::render('AuditTrails/Show', [
            'activity' => $this->serializeActivity($activity),
            'backUrl' => route('admin.audittrails.index', $backParameters),
        ]);
    }

    /**
     * @return array{
     *     id: int|string,
     *     log_name: string|null,
     *     description: string,
     *     event: string|null,
     *     subject_type: string|null,
     *     subject_id: string|null,
     *     causer: array{name: string, type: string}|null,
     *     attribute_changes: array<string, mixed>,
     *     created_at: string|null
     * }
     */
    private function serializeActivity(Activity $activity): array
    {
        $causer = $activity->causer;
        $causerName = $causer?->getAttribute('name');
        $causerEmail = $causer?->getAttribute('email');

        return [
            'id' => $activity->getKey(),
            'log_name' => $activity->log_name,
            'description' => $activity->description,
            'event' => $activity->event,
            'subject_type' => $activity->subject_type,
            'subject_id' => $activity->subject_id === null ? null : (string) $activity->subject_id,
            'causer' => $causer === null ? null : [
                'name' => $causerName ?: $causerEmail ?: class_basename($causer),
                'type' => class_basename($causer),
            ],
            'attribute_changes' => $activity->attribute_changes?->toArray() ?? [],
            'created_at' => $activity->created_at?->toIso8601String(),
        ];
    }
}
