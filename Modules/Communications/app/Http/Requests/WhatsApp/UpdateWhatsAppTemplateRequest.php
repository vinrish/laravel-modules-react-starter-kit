<?php

declare(strict_types=1);

namespace Modules\Communications\Http\Requests\WhatsApp;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Modules\Communications\Models\WhatsAppTemplate;

final class UpdateWhatsAppTemplateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('update', $this->route('whatsAppTemplate')) ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $whatsAppTemplate = $this->route('whatsAppTemplate');
        $templateId = $whatsAppTemplate instanceof WhatsAppTemplate ? $whatsAppTemplate->getKey() : null;

        return [
            'name' => ['required', 'string', 'max:120', Rule::unique('whatsapp_templates', 'name')->ignore($templateId)],
            'key' => [
                'required',
                'string',
                'max:100',
                'regex:/\A[a-z][a-z0-9]*(?:[._-][a-z0-9]+)*\z/',
                Rule::unique('whatsapp_templates', 'key')->ignore($templateId),
            ],
            'template_name' => ['required', 'string', 'max:512', 'regex:/\A[a-z0-9_]+\z/'],
            'language_code' => ['required', 'string', 'max:35', 'regex:/\A[a-z]{2,3}(?:_[A-Za-z0-9]{2,8})*\z/'],
            'parameter_names' => ['sometimes', 'array', 'max:100'],
            'parameter_names.*' => ['required', 'string', 'max:100', 'regex:/\A[A-Za-z][A-Za-z0-9_]*\z/', 'distinct:strict'],
        ];
    }
}
