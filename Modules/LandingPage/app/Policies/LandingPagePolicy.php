<?php

declare(strict_types=1);

namespace Modules\LandingPage\Policies;

use Modules\Auth\Models\User;
use Modules\Role\Enums\PermissionName;

final class LandingPagePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::ViewWebsite->value);
    }

    public function view(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::ViewWebsite->value);
    }

    public function create(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::UpdateWebsite->value);
    }

    public function update(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::UpdateWebsite->value);
    }

    public function delete(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::UpdateWebsite->value);
    }
}
