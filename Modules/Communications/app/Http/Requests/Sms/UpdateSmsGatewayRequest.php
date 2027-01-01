<?php

declare(strict_types=1);

namespace Modules\Communications\Http\Requests\Sms;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;
use Modules\Communications\Models\SmsGateway;

final class UpdateSmsGatewayRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('update', $this->route('smsGateway')) ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $smsGateway = $this->route('smsGateway');
        $provider = $smsGateway instanceof SmsGateway ? $smsGateway->provider : null;
        $credentialFields = $provider?->credentialFields() ?? [];
        $credentialKeys = implode(',', array_column($credentialFields, 'key'));
        $rules = [
            'name' => [
                'required',
                'string',
                'max:100',
                Rule::unique('sms_gateways', 'name')->ignore($smsGateway instanceof SmsGateway ? $smsGateway->getKey() : null),
            ],
            'provider' => [
                'required',
                'string',
                Rule::in($provider === null ? [] : [$provider->value]),
            ],
            'credentials' => $credentialKeys === ''
                ? ['sometimes', 'array']
                : ['sometimes', 'array:'.$credentialKeys],
            'is_enabled' => ['required', 'boolean'],
            'is_default' => ['required', 'boolean'],
        ];

        foreach ($credentialFields as $field) {
            $rules['credentials.'.$field['key']] = [
                'nullable',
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
