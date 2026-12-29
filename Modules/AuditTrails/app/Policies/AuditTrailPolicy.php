<?php

declare(strict_types=1);

namespace Modules\AuditTrails\Policies;

use Modules\Auth\Models\User;
use Modules\Role\Enums\PermissionName;

final class AuditTrailPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::ViewAllActivityLogs->value);
    }

    public function view(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::ViewActivityLog->value);
    }
}
