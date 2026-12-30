<?php

declare(strict_types=1);

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Modules\Role\Enums\PermissionName;
use Modules\Role\Enums\RoleName;

// Route::middleware(['auth'])->get('/users', function (Request $request): RedirectResponse {
//    if ($request->user()?->hasRole(RoleName::Admin->value)) {
//        return to_route('admin.users.index');
//    }
//
//    return to_route('dashboard');
// })->name('users');
//
// Route::middleware(['auth'])->get('/settings', function (Request $request): RedirectResponse {
//    if ($request->user()?->hasRole(RoleName::Admin->value)) {
//        return to_route('admin.settings.index');
//    }
//
//    return to_route('home');
// })->name('settings');
Route::middleware(['auth'])->get('/users', function (Request $request): RedirectResponse {
    if ($request->user()?->hasRole(RoleName::Admin->value)
        || $request->user()?->hasPermissionTo(PermissionName::ViewAllUsers->value)) {
        return to_route('admin.users.index');
    }

    return to_route('dashboard');
})->name('users');

Route::middleware(['auth'])->get('/settings', function (Request $request): RedirectResponse {
    if ($request->user()?->hasRole(RoleName::Admin->value)) {
        return to_route('admin.settings.index');
    }

    return to_route('home');
})->name('settings');

Route::fallback(function (Request $request): RedirectResponse {
    if ($request->path() === '/') {
        return to_route('login');
    }

    abort(404);
});
