<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\Admin\Http\Controllers\DashboardController;
use Modules\Admin\Http\Controllers\ModuleInstallerController;
use Modules\Admin\Http\Controllers\SystemSettingController;
use Modules\Admin\Http\Controllers\UserController;
use Modules\Admin\Http\Controllers\WebsiteController;
use Modules\Admin\Models\SystemSetting;
use Modules\Admin\Models\WhitelistedIp;
use Modules\Admin\Services\ModuleManager;
use Modules\Auth\Models\User;

Route::middleware(['auth', 'verified'])->prefix('admin')->name('admin.')->group(function (): void {
    Route::get('/dashboard', [DashboardController::class, 'index'])
        ->middleware('can:viewAny,'.DashboardController::class)
        ->name('dashboard');
    Route::get('/', [DashboardController::class, 'index'])
        ->middleware('can:viewAny,'.DashboardController::class);

    Route::get('modules', [ModuleInstallerController::class, 'index'])
        ->middleware('can:viewAny,'.ModuleManager::class)
        ->name('modules.index');
    Route::post('modules', [ModuleInstallerController::class, 'store'])
        ->middleware('can:install,'.ModuleManager::class)
        ->name('modules.install');
    Route::patch('modules/{module}/status', [ModuleInstallerController::class, 'update'])
        ->where('module', '[A-Z][A-Za-z0-9]*')
        ->middleware('can:update,'.ModuleManager::class)
        ->name('modules.status');
    Route::delete('modules/{module}', [ModuleInstallerController::class, 'destroy'])
        ->where('module', '[A-Z][A-Za-z0-9]*')
        ->middleware('can:delete,'.ModuleManager::class)
        ->name('modules.destroy');

    Route::get('settings', [SystemSettingController::class, 'index'])
        ->middleware('can:viewAny,'.SystemSetting::class)
        ->name('settings.index');
    Route::post('settings', [SystemSettingController::class, 'update'])
        ->middleware('can:update,'.SystemSetting::class)
        ->name('settings.update');
    Route::get('website', [WebsiteController::class, 'index'])
        ->middleware('can:viewAny,'.WebsiteController::class)
        ->name('website.index');
    Route::put('website', [WebsiteController::class, 'update'])
        ->middleware('can:update,'.WebsiteController::class)
        ->name('website.update');
    Route::post('website/images', [WebsiteController::class, 'storeImage'])
        ->middleware('can:uploadImage,'.WebsiteController::class)
        ->name('website.images.store');
    Route::post('settings/ips', [SystemSettingController::class, 'storeIp'])
        ->middleware('can:create,'.WhitelistedIp::class)
        ->name('settings.ips.store');
    Route::put('settings/ips/{whitelistedIp}', [SystemSettingController::class, 'updateIp'])
        ->middleware('can:update,whitelistedIp')
        ->name('settings.ips.update');
    Route::delete('settings/ips/{whitelistedIp}', [SystemSettingController::class, 'destroyIp'])
        ->middleware('can:delete,whitelistedIp')
        ->name('settings.ips.destroy');
    Route::patch('settings/ips/{whitelistedIp}/toggle', [SystemSettingController::class, 'toggleIpStatus'])
        ->middleware('can:toggle,whitelistedIp')
        ->name('settings.ips.toggle');
    Route::post('settings/ips/toggle-whitelist', [SystemSettingController::class, 'toggleIpWhitelist'])
        ->middleware('can:toggleIpWhitelist,'.SystemSetting::class)
        ->name('settings.ips.toggle-whitelist');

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
