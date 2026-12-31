<?php

declare(strict_types=1);

namespace Modules\Auth\Actions;

use Illuminate\Support\Facades\Storage;
use Modules\Auth\Models\User;

final class DeleteAvatarAction
{
    /**
     * Delete the user's avatar if it exists.
     */
    public function execute(User $user): void
    {
        if ($user->avatar && Storage::disk('public')->exists($user->avatar)) {
            Storage::disk('public')->delete($user->avatar);
        }

        $user->forceFill([
            'avatar' => null,
        ])->save();
    }
}
