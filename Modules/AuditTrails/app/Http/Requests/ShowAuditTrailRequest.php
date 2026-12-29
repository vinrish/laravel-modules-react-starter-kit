<?php

declare(strict_types=1);

namespace Modules\AuditTrails\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Spatie\Activitylog\Models\Activity;

final class ShowAuditTrailRequest extends FormRequest
{
    public function authorize(): bool
    {
        $activity = $this->route('activity');

        return $activity instanceof Activity && ($this->user()?->can('view', $activity) ?? false);
    }
}
