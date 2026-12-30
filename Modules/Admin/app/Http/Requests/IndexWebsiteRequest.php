<?php

declare(strict_types=1);

namespace Modules\Admin\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Modules\Admin\Http\Controllers\WebsiteController;

final class IndexWebsiteRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('viewAny', WebsiteController::class) ?? false;
    }
}
