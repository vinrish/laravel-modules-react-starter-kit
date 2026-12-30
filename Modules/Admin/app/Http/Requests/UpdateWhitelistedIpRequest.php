<?php

declare(strict_types=1);

namespace Modules\Admin\Http\Requests;

use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Modules\Admin\Models\WhitelistedIp;

final class UpdateWhitelistedIpRequest extends FormRequest
{
    public function authorize(): bool
    {
        $whitelistedIp = $this->route('whitelistedIp');

        return $whitelistedIp instanceof WhitelistedIp
            && ($this->user()?->can('update', $whitelistedIp) ?? false);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'ip_address' => [
                'required',
                'string',
                'max:45',
                function (string $attribute, mixed $value, Closure $fail): void {
                    if (! is_string($value) || ! StoreWhitelistedIpRequest::isValidIpOrCidr($value)) {
                        $fail('The '.$attribute.' must be a valid IPv4, IPv6 address, or CIDR notation (e.g. 192.168.1.1 or 10.0.0.0/24).');
                    }
                },
            ],
            'label' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }
}
