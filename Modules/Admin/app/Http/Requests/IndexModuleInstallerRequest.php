<?php

declare(strict_types=1);

namespace Modules\Admin\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Modules\Admin\Services\ModuleManager;

final class IndexModuleInstallerRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('viewAny', ModuleManager::class) ?? false;
    }
}
