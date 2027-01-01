<?php

declare(strict_types=1);

namespace Modules\Communications\Http\Requests\Sms;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Modules\Communications\Models\SmsTemplate;

final class UpdateSmsTemplateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('update', $this->route('smsTemplate')) ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $smsTemplate = $this->route('smsTemplate');

        return [
            'name' => [
                'required',
                'string',
                'max:120',
                Rule::unique('sms_templates', 'name')->ignore($smsTemplate instanceof SmsTemplate ? $smsTemplate->getKey() : null),
            ],
            'key' => [
                'required',
                'string',
                'max:100',
                'regex:/\A[a-z][a-z0-9]*(?:[._-][a-z0-9]+)*\z/',
                Rule::unique('sms_templates', 'key')->ignore($smsTemplate instanceof SmsTemplate ? $smsTemplate->getKey() : null),
            ],
            'body' => ['required', 'string', 'max:5000'],
        ];
    }
}
