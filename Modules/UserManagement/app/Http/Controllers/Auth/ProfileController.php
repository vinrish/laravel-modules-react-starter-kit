<?php

declare(strict_types=1);

namespace Modules\Auth\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Auth\Actions\DeleteAvatarAction;
use Modules\Auth\Actions\DeleteUserAccountAction;
use Modules\Auth\Actions\LogoutOtherBrowserSessionsAction;
use Modules\Auth\Actions\UpdateProfileInformationAction;
use Modules\Auth\Actions\UpdateUserPasswordAction;
use Modules\Auth\Actions\UploadAvatarAction;
use Modules\Auth\Http\Requests\AvatarUploadRequest;
use Modules\Auth\Http\Requests\DeleteAccountRequest;
use Modules\Auth\Http\Requests\LogoutOtherSessionsRequest;
use Modules\Auth\Http\Requests\PasswordUpdateRequest;
use Modules\Auth\Http\Requests\ProfileUpdateRequest;
use Modules\Auth\Models\User;
use Modules\Auth\Services\BrowserSessionService;

final readonly class ProfileController
{
    public function __construct(
        private BrowserSessionService $browserSessionService,
        private UpdateProfileInformationAction $updateProfileInformationAction,
        private UploadAvatarAction $uploadAvatarAction,
        private DeleteAvatarAction $deleteAvatarAction,
        private UpdateUserPasswordAction $updateUserPasswordAction,
        private LogoutOtherBrowserSessionsAction $logoutOtherBrowserSessionsAction,
        private DeleteUserAccountAction $deleteUserAccountAction,
    ) {}

    /**
     * Display the user's profile form.
     */
    public function edit(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();

        return Inertia::render('Auth/Profile/Index', [
            'mustVerifyEmail' => true,
            'status' => $request->session()->get('status'),
            'sessions' => $this->browserSessionService->getSessions($request, $user),
        ]);
    }

    /**
     * Update the user's profile information.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $avatar = $request->file('avatar');

        $this->updateProfileInformationAction->execute($user, [
            'name' => $request->string('name')->toString(),
            'email' => $request->string('email')->toString(),
            'avatar' => $avatar instanceof UploadedFile ? $avatar : null,
        ]);

        return back()->with('success', 'Profile information updated successfully.');
    }

    /**
     * Upload a new avatar for the user.
     */
    public function uploadAvatar(AvatarUploadRequest $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        /** @var UploadedFile $avatarFile */
        $avatarFile = $request->file('avatar');

        $this->uploadAvatarAction->execute($user, $avatarFile);

        return back()->with('success', 'Profile picture updated successfully.');
    }

    /**
     * Delete the user's avatar.
     */
    public function destroyAvatar(Request $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $this->deleteAvatarAction->execute($user);

        return back()->with('success', 'Profile picture removed successfully.');
    }

    /**
     * Update the user's password.
     */
    public function updatePassword(PasswordUpdateRequest $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $this->updateUserPasswordAction->execute($user, $request->validated('password'));

        return back()->with('success', 'Password updated successfully.');
    }

    /**
     * Log out of other browser sessions.
     */
    public function destroyOtherSessions(LogoutOtherSessionsRequest $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $this->logoutOtherBrowserSessionsAction->execute($request, $user, $request->validated('password'));

        return back()->with('success', 'Other browser sessions have been logged out successfully.');
    }

    /**
     * Delete the user's account.
     */
    public function destroy(DeleteAccountRequest $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $this->deleteUserAccountAction->execute($request, $user);

        return redirect('/')->with('success', 'Your account has been deleted.');
    }
}
