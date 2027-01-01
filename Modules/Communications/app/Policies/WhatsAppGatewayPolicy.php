<?php

declare(strict_types=1);

namespace Modules\Communications\Policies;

use Modules\Auth\Models\User;
use Modules\Role\Enums\PermissionName;

final class WhatsAppGatewayPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::ViewSystemSettings->value);
    }

    public function reply(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::UpdateSystemSettings->value);
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::UpdateSystemSettings->value);
    }

    public function update(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::UpdateSystemSettings->value);
    }

    public function delete(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::UpdateSystemSettings->value);
    }
}
