<?php

declare(strict_types=1);

namespace Modules\UserManagement\Actions;

use Modules\Auth\Models\User;
use Modules\UserManagement\DataTransferObjects\UserData;

final readonly class CreateUserAction
{
    /**
     * Create a new user and assign roles.
     */
    public function handle(UserData $data): User
    {
        /** @var User $user */
        $user = User::query()->create([
            'name' => $data->name,
            'email' => $data->email,
            'password' => $data->password ?? 'password',
            'is_active' => $data->isActive ?? true,
            'email_verified_at' => now(),
        ]);

        if ($data->roles !== null && $data->roles !== []) {
            $user->syncRoles($data->roles);
        }

        return $user;
    }
}
