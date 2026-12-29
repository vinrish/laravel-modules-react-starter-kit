<?php

declare(strict_types=1);

namespace Modules\Admin\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Modules\Admin\Services\ModuleManager;

final class UninstallModuleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('delete', ModuleManager::class) ?? false;
    }
}
