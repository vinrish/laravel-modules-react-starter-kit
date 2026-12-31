<?php

declare(strict_types=1);

namespace Modules\UserManagement\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Modules\Auth\Models\User;
use Modules\Role\Enums\PermissionName;

final class UpdateUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        $target = $this->route('user');

        if ($user === null || ! $target instanceof User || ! $user->can('update', $target)) {
            return false;
        }

        $roles = $this->input('roles');

        if (is_array($roles) && ! $user->hasPermissionTo(PermissionName::EditRole->value)) {
            return false;
        }

        $isActive = $this->input('is_active');

        if ($isActive === null || ! in_array($isActive, [true, false, 0, 1, '0', '1'], true)) {
            return true;
        }

        $ability = in_array($isActive, [true, 1, '1'], true) ? 'activate' : 'deactivate';

        return $user->can($ability, $target);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $userId = $this->route('user');

        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'string',
                'lowercase',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($userId),
            ],
            'password' => ['nullable', 'string', Password::defaults(), 'confirmed'],
            'roles' => ['nullable', 'array'],
            'roles.*' => ['string', Rule::exists('roles', 'name')],
            'is_active' => ['nullable', 'boolean'],
        ];
    }
}
