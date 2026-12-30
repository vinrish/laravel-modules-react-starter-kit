<?php

declare(strict_types=1);

namespace Modules\Admin\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Modules\Admin\Models\SystemSetting;

final class ToggleIpWhitelistRequest extends FormRequest
{
    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'enabled' => ['required', 'boolean'],
        ];
    }

    public function authorize(): bool
    {
        return $this->user()?->can('toggleIpWhitelist', SystemSetting::class) ?? false;
    }
}
