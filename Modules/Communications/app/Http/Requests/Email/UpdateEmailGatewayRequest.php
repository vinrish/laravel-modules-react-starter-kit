<?php

declare(strict_types=1);

namespace Modules\Communications\Http\Requests\Email;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;
use Modules\Communications\Enums\EmailEncryption;
use Modules\Communications\Models\EmailGateway;

final class UpdateEmailGatewayRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('update', $this->route('emailGateway')) ?? false;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $emailGateway = $this->route('emailGateway');

        return [
            'name' => [
                'required',
                'string',
                'max:100',
                Rule::unique('email_gateways', 'name')->ignore($emailGateway instanceof EmailGateway ? $emailGateway->getKey() : null),
            ],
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
            $emailGateway = $this->route('emailGateway');
            $usernameProvided = filled($this->input('username'));
            $passwordProvided = filled($this->input('password'));

            if ($passwordProvided && ! $usernameProvided) {
                $validator->errors()->add('username', 'Provide an SMTP username when setting a password.');
            }

            if ($usernameProvided && ! $passwordProvided && (! $emailGateway instanceof EmailGateway || $emailGateway->password === null)) {
                $validator->errors()->add('password', 'Provide an SMTP password for this username.');
            }

            if ($this->boolean('is_default') && ! $this->boolean('is_enabled')) {
                $validator->errors()->add('is_default', 'A disabled gateway cannot be selected as the default.');
            }
        }];
    }
}
