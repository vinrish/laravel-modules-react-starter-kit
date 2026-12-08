<?php

declare(strict_types=1);

namespace Modules\Admin\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\File;

final class InstallModuleRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'module' => ['required', 'file', File::types(['zip'])->max('50mb'), 'extensions:zip'],
        ];
    }

    public function authorize(): bool
    {
        return true;
    }
}
