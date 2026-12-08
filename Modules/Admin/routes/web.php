<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\Admin\Http\Controllers\DashboardController;
use Modules\Admin\Http\Controllers\ModuleInstallerController;
use Modules\Admin\Http\Controllers\SystemSettingController;
use Modules\Admin\Http\Controllers\UserController;
use Modules\Admin\Http\Controllers\WebsiteController;

Route::middleware(['auth', 'verified', 'role:admin'])->prefix('admin')->name('admin.')->group(function (): void {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/', [DashboardController::class, 'index']);

    Route::get('modules', [ModuleInstallerController::class, 'index'])->name('modules.index');
    Route::post('modules', [ModuleInstallerController::class, 'store'])->name('modules.install');
    Route::patch('modules/{module}/status', [ModuleInstallerController::class, 'update'])
        ->where('module', '[A-Z][A-Za-z0-9]*')
        ->name('modules.status');
    Route::delete('modules/{module}', [ModuleInstallerController::class, 'destroy'])
        ->where('module', '[A-Z][A-Za-z0-9]*')
        ->name('modules.destroy');

    Route::patch('users/{user}/activate', [UserController::class, 'activate'])->name('users.activate');
    Route::patch('users/{user}/deactivate', [UserController::class, 'deactivate'])->name('users.deactivate');
    Route::resource('users', UserController::class);

    Route::get('settings', [SystemSettingController::class, 'index'])->name('settings.index');
    Route::post('settings', [SystemSettingController::class, 'update'])->name('settings.update');
    Route::get('website', [WebsiteController::class, 'index'])->name('website.index');
    Route::put('website', [WebsiteController::class, 'update'])->name('website.update');
    Route::post('website/images', [WebsiteController::class, 'storeImage'])->name('website.images.store');
    Route::post('settings/ips', [SystemSettingController::class, 'storeIp'])->name('settings.ips.store');
    Route::put('settings/ips/{whitelistedIp}', [SystemSettingController::class, 'updateIp'])->name('settings.ips.update');
    Route::delete('settings/ips/{whitelistedIp}', [SystemSettingController::class, 'destroyIp'])->name('settings.ips.destroy');
    Route::patch('settings/ips/{whitelistedIp}/toggle', [SystemSettingController::class, 'toggleIpStatus'])->name('settings.ips.toggle');
    Route::post('settings/ips/toggle-whitelist', [SystemSettingController::class, 'toggleIpWhitelist'])->name('settings.ips.toggle-whitelist');
});
