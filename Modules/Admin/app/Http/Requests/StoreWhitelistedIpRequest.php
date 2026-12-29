<?php

declare(strict_types=1);

namespace Modules\Admin\Http\Requests;

use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Modules\Admin\Models\WhitelistedIp;

final class StoreWhitelistedIpRequest extends FormRequest
{
    /**
     * Verify if the provided value is a valid IP or CIDR block.
     */
    public static function isValidIpOrCidr(string $value): bool
    {
        $value = mb_trim($value);

        if (filter_var($value, FILTER_VALIDATE_IP) !== false) {
            return true;
        }

        if (str_contains($value, '/')) {
            $parts = explode('/', $value, 2);
            $ip = $parts[0];
            $mask = $parts[1];

            if (! is_numeric($mask)) {
                return false;
            }

            $maskInt = (int) $mask;

            if (filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4) !== false) {
                return $maskInt >= 0 && $maskInt <= 32;
            }

            if (filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV6) !== false) {
                return $maskInt >= 0 && $maskInt <= 128;
            }
        }

        return false;
    }

    public function authorize(): bool
    {
        return $this->user()?->can('create', WhitelistedIp::class) ?? false;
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
                    if (! is_string($value) || ! self::isValidIpOrCidr($value)) {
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
