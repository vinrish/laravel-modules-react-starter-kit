<?php

declare(strict_types=1);

namespace Modules\Admin\Policies;

use Modules\Auth\Models\User;
use Modules\Role\Enums\PermissionName;

final class WebsitePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::ViewWebsite->value);
    }

    public function update(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::UpdateWebsite->value);
    }

    public function uploadImage(User $user): bool
    {
        return $user->hasPermissionTo(PermissionName::UploadWebsiteImage->value);
    }
}
