<?php

declare(strict_types=1);

namespace Modules\Auth\Actions;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Modules\Auth\Models\User;

final class DeleteUserAccountAction
{
    public function __construct(
        private readonly DeleteAvatarAction $deleteAvatarAction,
    ) {}

    /**
     * Delete the given user's account and invalidate session.
     */
    public function execute(Request $request, User $user): void
    {
        $this->deleteAvatarAction->execute($user);

        Auth::logout();

        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();
    }
}
