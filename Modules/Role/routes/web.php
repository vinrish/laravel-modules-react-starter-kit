<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\Role\Http\Controllers\PermissionController;
use Modules\Role\Http\Controllers\RoleController;
use Spatie\Permission\Models\Role;

Route::middleware(['auth', 'verified'])->group(function (): void {
    Route::get('roles', [RoleController::class, 'index'])
        ->middleware('can:viewAny,'.Role::class)
        ->name('roles.index');
    Route::get('roles/create', [RoleController::class, 'create'])
        ->middleware('can:create,'.Role::class)
        ->name('roles.create');
    Route::post('roles', [RoleController::class, 'store'])
        ->middleware('can:create,'.Role::class)
        ->name('roles.store');
    Route::get('roles/{role}', [RoleController::class, 'show'])
        ->middleware('can:view,role')
        ->name('roles.show');
    Route::get('roles/{role}/edit', [RoleController::class, 'edit'])
        ->middleware('can:update,role')
        ->name('roles.edit');
    Route::match(['PUT', 'PATCH'], 'roles/{role}', [RoleController::class, 'update'])
        ->middleware('can:update,role')
        ->name('roles.update');
    Route::delete('roles/{role}', [RoleController::class, 'destroy'])
        ->middleware('can:delete,role')
        ->name('roles.destroy');

    Route::get('permissions', [PermissionController::class, 'index'])
        ->middleware('can:viewAny,'.Role::class)
        ->name('permissions.index');
});
