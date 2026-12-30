<?php

declare(strict_types=1);

namespace Modules\Admin\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\File;
use Modules\Admin\Services\ModuleManager;

final class InstallModuleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('install', ModuleManager::class) ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'module' => ['required', 'file', File::types(['zip'])->max('50mb'), 'extensions:zip'],
        ];
    }
}
