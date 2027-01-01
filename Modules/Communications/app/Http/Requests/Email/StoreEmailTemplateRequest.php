<?php

declare(strict_types=1);

namespace Modules\Communications\Http\Requests\Email;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Modules\Communications\Models\EmailTemplate;

final class StoreEmailTemplateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', EmailTemplate::class) ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120', Rule::unique('email_templates', 'name')],
            'key' => [
                'required',
                'string',
                'max:100',
                'regex:/\A[a-z][a-z0-9]*(?:[._-][a-z0-9]+)*\z/',
                Rule::unique('email_templates', 'key'),
            ],
            'subject' => ['required', 'string', 'max:255', 'not_regex:/[\r\n]/'],
            'body' => ['required', 'string', 'max:50000'],
        ];
    }
}
