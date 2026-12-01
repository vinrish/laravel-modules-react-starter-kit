<?php

declare(strict_types=1);

namespace Modules\Auth\Actions;

use Illuminate\Http\UploadedFile;
use Modules\Auth\Models\User;

final readonly class UpdateProfileInformationAction
{
    public function __construct(
        private UploadAvatarAction $uploadAvatarAction,
    ) {}

    /**
     * Update the given verified user's profile information.
     *
     * @param  array{name: string, email: string, avatar?: UploadedFile|null}  $input
     */
    public function execute(User $user, array $input): void
    {
        if (isset($input['avatar']) && $input['avatar'] instanceof UploadedFile) {
            $this->uploadAvatarAction->execute($user, $input['avatar']);
        }

        if ($input['email'] !== $user->email) {
            $user->forceFill([
                'name' => $input['name'],
                'email' => $input['email'],
                'email_verified_at' => null,
            ])->save();

            $user->sendEmailVerificationNotification();
        } else {
            $user->forceFill([
                'name' => $input['name'],
                'email' => $input['email'],
            ])->save();
        }
    }
}
