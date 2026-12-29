<?php

declare(strict_types=1);

namespace Modules\AuditTrails\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Spatie\Activitylog\Models\Activity;

final class IndexAuditTrailRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('viewAny', Activity::class) ?? false;
    }
}
