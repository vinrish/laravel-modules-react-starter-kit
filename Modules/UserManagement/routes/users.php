<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\Auth\Models\User;
use Modules\UserManagement\Http\Controllers\UserController;

Route::middleware(['auth', 'verified'])->prefix('admin')->name('admin.')->group(function (): void {
    Route::get('users', [UserController::class, 'index'])
        ->middleware('can:viewAny,'.User::class)
        ->name('users.index');
    Route::get('users/create', [UserController::class, 'create'])
        ->middleware('can:create,'.User::class)
        ->name('users.create');
    Route::post('users', [UserController::class, 'store'])
        ->middleware('can:create,'.User::class)
        ->name('users.store');
    Route::get('users/{user}', [UserController::class, 'show'])
        ->middleware('can:view,user')
        ->name('users.show');
    Route::get('users/{user}/edit', [UserController::class, 'edit'])
        ->middleware('can:edit,user')
        ->name('users.edit');
    Route::match(['PUT', 'PATCH'], 'users/{user}', [UserController::class, 'update'])
        ->middleware('can:update,user')
        ->name('users.update');
    Route::delete('users/{user}', [UserController::class, 'destroy'])
        ->middleware('can:delete,user')
        ->name('users.destroy');
    Route::patch('users/{user}/activate', [UserController::class, 'activate'])
        ->middleware('can:activate,user')
        ->name('users.activate');
    Route::patch('users/{user}/deactivate', [UserController::class, 'deactivate'])
        ->middleware('can:deactivate,user')
        ->name('users.deactivate');
});
