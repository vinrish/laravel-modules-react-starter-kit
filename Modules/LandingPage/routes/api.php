<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\LandingPage\Http\Controllers\LandingPageController;

Route::middleware(['auth:sanctum'])->prefix('v1')->group(function (): void {
    Route::get('landingpages', [LandingPageController::class, 'index'])
        ->middleware('can:viewAny,'.LandingPageController::class)
        ->name('landingpage.index');
    Route::post('landingpages', [LandingPageController::class, 'store'])
        ->middleware('can:create,'.LandingPageController::class)
        ->name('landingpage.store');
    Route::get('landingpages/{landingpage}', [LandingPageController::class, 'show'])
        ->middleware('can:view,'.LandingPageController::class)
        ->name('landingpage.show');
    Route::match(['PUT', 'PATCH'], 'landingpages/{landingpage}', [LandingPageController::class, 'update'])
        ->middleware('can:update,'.LandingPageController::class)
        ->name('landingpage.update');
    Route::delete('landingpages/{landingpage}', [LandingPageController::class, 'destroy'])
        ->middleware('can:delete,'.LandingPageController::class)
        ->name('landingpage.destroy');
});
