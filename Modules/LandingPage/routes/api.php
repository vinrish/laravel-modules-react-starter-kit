<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\LandingPage\Http\Controllers\LandingPageController;

Route::middleware(['auth:sanctum'])->prefix('v1')->group(function (): void {
    Route::apiResource('landingpages', LandingPageController::class)->names('landingpage');
});
