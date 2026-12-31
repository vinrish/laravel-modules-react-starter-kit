<?php

declare(strict_types=1);

namespace Modules\UserManagement\Actions;

use Modules\Auth\Models\User;
use Modules\UserManagement\DataTransferObjects\UserData;

final readonly class UpdateUserAction
{
    /**
     * Update an existing user and synchronize roles.
     */
    public function handle(User $user, UserData $data): User
    {
        $attributes = [
            'name' => $data->name,
            'email' => $data->email,
        ];

        if ($data->isActive !== null) {
            $attributes['is_active'] = $data->isActive;
        }

        if ($data->password !== null && $data->password !== '') {
            $attributes['password'] = $data->password;
        }

        $user->update($attributes);

        if ($data->roles !== null) {
            $user->syncRoles($data->roles);
        }

        return $user->refresh();
    }
}
