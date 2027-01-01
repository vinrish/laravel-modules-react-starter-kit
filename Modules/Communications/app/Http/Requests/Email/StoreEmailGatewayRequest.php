<?php

declare(strict_types=1);

namespace Modules\Communications\Http\Requests\Email;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;
use Modules\Communications\Enums\EmailEncryption;
use Modules\Communications\Models\EmailGateway;

final class StoreEmailGatewayRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', EmailGateway::class) ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100', Rule::unique('email_gateways', 'name')],
            'host' => ['required', 'string', 'max:255'],
            'port' => ['required', 'integer', 'between:1,65535'],
            'encryption' => ['required', 'string', Rule::enum(EmailEncryption::class)],
            'username' => ['nullable', 'string', 'max:255'],
            'password' => ['nullable', 'string', 'max:1024'],
            'from_address' => ['required', 'email', 'max:255'],
            'from_name' => ['required', 'string', 'max:255'],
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
            if (filled($this->input('username')) !== filled($this->input('password'))) {
                $field = filled($this->input('username')) ? 'password' : 'username';
                $validator->errors()->add($field, 'Provide both SMTP username and password, or leave both blank.');
            }

            if ($this->boolean('is_default') && ! $this->boolean('is_enabled')) {
                $validator->errors()->add('is_default', 'A disabled gateway cannot be selected as the default.');
            }
        }];
    }
}
