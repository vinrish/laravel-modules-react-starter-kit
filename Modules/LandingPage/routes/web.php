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
    Route::get('landingpages', [LandingPageController::class, 'index'])
        ->middleware('can:viewAny,'.LandingPageController::class)
        ->name('landingpage.index');
    Route::get('landingpages/create', [LandingPageController::class, 'create'])
        ->middleware('can:create,'.LandingPageController::class)
        ->name('landingpage.create');
    Route::post('landingpages', [LandingPageController::class, 'store'])
        ->middleware('can:create,'.LandingPageController::class)
        ->name('landingpage.store');
    Route::get('landingpages/{landingpage}', [LandingPageController::class, 'show'])
        ->middleware('can:view,'.LandingPageController::class)
        ->name('landingpage.show');
    Route::get('landingpages/{landingpage}/edit', [LandingPageController::class, 'edit'])
        ->middleware('can:update,'.LandingPageController::class)
        ->name('landingpage.edit');
    Route::match(['PUT', 'PATCH'], 'landingpages/{landingpage}', [LandingPageController::class, 'update'])
        ->middleware('can:update,'.LandingPageController::class)
        ->name('landingpage.update');
    Route::delete('landingpages/{landingpage}', [LandingPageController::class, 'destroy'])
        ->middleware('can:delete,'.LandingPageController::class)
        ->name('landingpage.destroy');
});
