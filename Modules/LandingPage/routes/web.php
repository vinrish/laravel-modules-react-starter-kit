<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\LandingPage\Http\Controllers\LandingPageController;

Route::middleware(['auth', 'verified'])->group(function () {
    Route::resource('landingpages', LandingPageController::class)->names('landingpage');
});
