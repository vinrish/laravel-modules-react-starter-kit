<?php

declare(strict_types=1);

namespace Modules\Communications\Http\Requests\Sms;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;
use Modules\Communications\Enums\SmsGatewayProvider;
use Modules\Communications\Models\SmsGateway;

final class StoreSmsGatewayRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', SmsGateway::class) ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $provider = SmsGatewayProvider::tryFrom((string) $this->input('provider'));
        $credentialFields = $provider?->credentialFields() ?? [];
        $credentialKeys = implode(',', array_column($credentialFields, 'key'));
        $rules = [
            'name' => ['required', 'string', 'max:100', Rule::unique('sms_gateways', 'name')],
            'provider' => ['required', 'string', Rule::enum(SmsGatewayProvider::class)],
            'credentials' => $credentialKeys === ''
                ? ['required', 'array']
                : ['required', 'array:'.$credentialKeys],
            'is_enabled' => ['required', 'boolean'],
            'is_default' => ['required', 'boolean'],
        ];

        foreach ($credentialFields as $field) {
            $rules['credentials.'.$field['key']] = [
                'required',
                'string',
                'max:'.($provider?->credentialMaxLength($field['key'], $this->input('credentials.'.$field['key'])) ?? 1024),
            ];
        }

        return $rules;
    }

    /**
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [function (Validator $validator): void {
            if ($this->boolean('is_default') && ! $this->boolean('is_enabled')) {
                $validator->errors()->add('is_default', 'A disabled gateway cannot be selected as the default.');
            }
        }];
    }
}
