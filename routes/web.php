<?php

declare(strict_types=1);

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Modules\Role\Enums\RoleName;

// $renderWebsitePage = static function (string $slug): Response {
//    $website = SystemSetting::getWebsiteSettings();
//    $page = collect($website['pages'])->firstWhere('slug', $slug);
//
//    abort_if($page === null, 404);
//
//    $pageUrl = static fn (string $pageSlug): string => match ($pageSlug) {
//        'home' => '/',
//        'features', 'about', 'contact' => "/{$pageSlug}",
//        default => "/pages/{$pageSlug}",
//    };
//
//    $website['pages'] = array_map(
//        static fn (array $websitePage): array => [...$websitePage, 'url' => $pageUrl($websitePage['slug'])],
//        $website['pages']
//    );
//    $website['navigation'] = array_values(array_filter(
//        $website['pages'],
//        static fn (array $websitePage): bool => $websitePage['show_in_navigation']
//    ));
//    $website['page'] = [...$page, 'url' => $pageUrl($page['slug'])];
//
//    return Inertia::render('PublicSite/Page', ['website' => $website]);
// };
//
// Route::get('/', static fn (): Response => $renderWebsitePage('home'))->name('home');
// Route::get('/features', static fn (): Response => $renderWebsitePage('features'))->name('features');
// Route::get('/about', static fn (): Response => $renderWebsitePage('about'))->name('about');
// Route::get('/contact', static fn (): Response => $renderWebsitePage('contact'))->name('contact');
// Route::get('/pages/{slug}', static function (string $slug) use ($renderWebsitePage): Response {
//    abort_if(in_array($slug, ['home', 'features', 'about', 'contact'], true), 404);
//
//    return $renderWebsitePage($slug);
// })->where('slug', '[a-z0-9]+(?:-[a-z0-9]+)*')->name('website.page');
//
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
    if ($request->user()?->hasRole(RoleName::Admin->value)) {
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
