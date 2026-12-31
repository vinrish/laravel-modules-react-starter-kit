<?php

declare(strict_types=1);

namespace Modules\Role\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Modules\Auth\Models\User;
use Modules\Role\Enums\PermissionName;

final class AssignRoleRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        $target = User::query()->find($this->input('user_id'));

        return $user !== null
            && $target !== null
            && $user->can('update', $target)
            && $user->hasPermissionTo(PermissionName::EditRole->value);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'user_id' => ['required', Rule::exists('users', 'id')],
            'roles' => ['required', 'array', 'min:1'],
            'roles.*' => ['string', Rule::exists('roles', 'name')],
        ];
    }
}
