<?php

declare(strict_types=1);

namespace Modules\LandingPage\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Modules\LandingPage\Http\Controllers\LandingPageController;

final class IndexLandingPageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('viewAny', LandingPageController::class) ?? false;
    }
}
