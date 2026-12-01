<?php

declare(strict_types=1);

namespace Modules\Auth\Actions;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Modules\Auth\Models\User;

final class LogoutOtherBrowserSessionsAction
{
    /**
     * Log out of other browser sessions for the user.
     */
    public function execute(Request $request, User $user, string $password): void
    {
        Auth::logoutOtherDevices($password);

        if (Schema::hasTable('sessions')) {
            DB::table('sessions')
                ->where('user_id', $user->getAuthIdentifier())
                ->where('id', '!=', $request->session()->getId())
                ->delete();
        }
    }
}
