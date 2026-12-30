<?php

declare(strict_types=1);

namespace Modules\Admin\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Modules\Admin\Models\WhitelistedIp;

final class ToggleWhitelistedIpStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        $whitelistedIp = $this->route('whitelistedIp');

        return $whitelistedIp instanceof WhitelistedIp
            && ($this->user()?->can('toggle', $whitelistedIp) ?? false);
    }
}
