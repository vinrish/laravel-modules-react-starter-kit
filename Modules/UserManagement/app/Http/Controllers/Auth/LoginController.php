<?php

declare(strict_types=1);

namespace Modules\Auth\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\User as GoogleUser;
use Modules\Admin\Models\SystemSetting;
use Modules\Auth\Actions\LoginAction;
use Modules\Auth\DataTransferObjects\LoginData;
use Modules\Auth\Http\Requests\LoginRequest;
use Modules\Auth\Models\User;
use Modules\Role\Enums\RoleName;

final readonly class LoginController
{
    /**
     * Show the login page.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/Login', [
            'canResetPassword' => true,
            'canLoginWithGoogle' => $this->canLoginWithGoogle(),
            'status' => session('status'),
        ]);
    }

    /**
     * Redirect to Google's OAuth consent screen.
     */
    public function redirectToGoogle(): RedirectResponse
    {
        if (! $this->canLoginWithGoogle()) {
            return $this->googleLoginUnavailable();
        }

        return Socialite::driver('google')->redirect();
    }

    /**
     * Authenticate an existing active user after Google verifies their email.
     */
    public function handleGoogleCallback(Request $request): RedirectResponse
    {
        if (! $this->canLoginWithGoogle()) {
            return $this->googleLoginUnavailable();
        }

        $googleUser = Socialite::driver('google')->user();

        if (! $googleUser instanceof GoogleUser
            || ($googleUser->getRaw()['email_verified'] ?? false) !== true
            || ! $googleUser->getEmail()) {
            return $this->rejectGoogleLogin();
        }

        $user = User::query()
            ->where('email', $googleUser->getEmail())
            ->where('is_active', true)
            ->first();

        if ($user === null) {
            return $this->rejectGoogleLogin();
        }

        if (! $user->hasVerifiedEmail()) {
            $user->markEmailAsVerified();
        }

        Auth::login($user);
        $request->session()->regenerate();

        if ($user->hasRole(RoleName::Admin->value)) {
            return redirect()->intended(route('admin.dashboard', absolute: false));
        }

        return redirect()->intended(route('home', absolute: false));
    }

    /**
     * Handle an incoming authentication request.
     */
    public function store(LoginRequest $request, LoginAction $login): RedirectResponse
    {
        $login->handle(LoginData::fromRequest($request));

        $request->session()->regenerate();

        if ($request->user()?->hasRole(RoleName::Admin->value)) {
            return redirect()->intended(route('admin.dashboard', absolute: false));
        }

        return redirect()->intended(route('home', absolute: false));
    }

    private function canLoginWithGoogle(): bool
    {
        return (bool) SystemSetting::get('google_login_enabled', false)
            && filled(config('services.google.client_id'))
            && filled(config('services.google.client_secret'));
    }

    private function googleLoginUnavailable(): RedirectResponse
    {
        return to_route('login')->with(
            'status',
            'Google sign-in is disabled or not configured.',
        );
    }

    private function rejectGoogleLogin(): RedirectResponse
    {
        return to_route('login')->with(
            'status',
            'Google sign-in is only available to verified, active accounts that already exist in this application.',
        );
    }
}
