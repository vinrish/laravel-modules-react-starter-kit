<?php

declare(strict_types=1);

namespace Modules\Communications\Http\Requests\WhatsApp;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;
use Modules\Communications\Models\WhatsAppGateway;

final class UpdateWhatsAppGatewayRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('update', $this->route('whatsAppGateway')) ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $whatsAppGateway = $this->route('whatsAppGateway');
        $gatewayId = $whatsAppGateway instanceof WhatsAppGateway ? $whatsAppGateway->getKey() : null;

        return [
            'name' => ['required', 'string', 'max:100', Rule::unique('whatsapp_gateways', 'name')->ignore($gatewayId)],
            'phone_number_id' => [
                'required',
                'string',
                'max:100',
                'regex:/\A[0-9]+\z/',
                Rule::unique('whatsapp_gateways', 'phone_number_id')->ignore($gatewayId),
            ],
            'access_token' => ['nullable', 'string', 'max:4096'],
            'app_secret' => ['nullable', 'string', 'max:4096'],
            'webhook_verify_token' => ['nullable', 'string', 'max:4096'],
            'is_enabled' => ['required', 'boolean'],
            'is_default' => ['required', 'boolean'],
        ];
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
