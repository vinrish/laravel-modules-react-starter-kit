<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\LandingPage\Http\Controllers\LandingPageController;
use Modules\LandingPage\Http\Controllers\PublicPageController;

Route::controller(PublicPageController::class)->group(function (): void {
    Route::get('/', 'home')->name('home');
    Route::get('/features', 'features')->name('features');
    Route::get('/about', 'about')->name('about');
    Route::get('/contact', 'contact')->name('contact');

    Route::get('/pages/{slug}', 'show')
        ->where('slug', '[a-z0-9]+(?:-[a-z0-9]+)*')
        ->name('website.page');
});

Route::middleware(['auth', 'verified'])->group(function (): void {
    Route::resource('landingpages', LandingPageController::class)->names('landingpage');
});
