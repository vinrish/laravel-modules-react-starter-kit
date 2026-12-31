<?php

declare(strict_types=1);

namespace Modules\UserManagement\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Modules\Auth\Models\User;
use Modules\Role\Enums\PermissionName;

final class StoreUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();

        if ($user === null || ! $user->can('create', User::class)) {
            return false;
        }

        $roles = $this->input('roles');

        if (is_array($roles) && $roles !== [] && ! $user->hasPermissionTo(PermissionName::EditRole->value)) {
            return false;
        }

        $isActive = $this->input('is_active');

        if ($isActive !== null && in_array($isActive, [true, false, 0, 1, '0', '1'], true)) {
            $permission = in_array($isActive, [true, 1, '1'], true)
                ? PermissionName::ActivateUser
                : PermissionName::DeactivateUser;

            return $user->hasPermissionTo($permission->value);
        }

        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', Rule::unique('users', 'email')],
            'password' => ['required', 'string', Password::defaults(), 'confirmed'],
            'roles' => ['nullable', 'array'],
            'roles.*' => ['string', Rule::exists('roles', 'name')],
            'is_active' => ['nullable', 'boolean'],
        ];
    }
}
