<?php

declare(strict_types=1);

namespace Modules\Admin\Policies;

use Modules\Auth\Models\User;
use Modules\Role\Enums\RoleName;

final class DashboardPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasRole(RoleName::Admin->value);
    }
}
