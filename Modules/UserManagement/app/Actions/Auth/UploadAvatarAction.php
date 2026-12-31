<?php

declare(strict_types=1);

namespace Modules\Auth\Actions;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Modules\Auth\Models\User;

final class UploadAvatarAction
{
    /**
     * Upload an avatar for the user and delete the previous one if it exists.
     */
    public function execute(User $user, UploadedFile $photo): string
    {
        if ($user->avatar && Storage::disk('public')->exists($user->avatar)) {
            Storage::disk('public')->delete($user->avatar);
        }

        $path = $photo->storePublicly('avatars', ['disk' => 'public']);

        $user->forceFill([
            'avatar' => $path,
        ])->save();

        return (string) $path;
    }
}
