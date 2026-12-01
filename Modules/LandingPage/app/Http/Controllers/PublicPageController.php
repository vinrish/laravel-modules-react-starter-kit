<?php

declare(strict_types=1);

namespace Modules\LandingPage\Http\Controllers;

use Illuminate\Routing\Controller;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Admin\Models\SystemSetting;

final class PublicPageController extends Controller
{
    public function home(): Response
    {
        return $this->renderWebsitePage('home');
    }

    public function features(): Response
    {
        return $this->renderWebsitePage('features');
    }

    public function about(): Response
    {
        return $this->renderWebsitePage('about');
    }

    public function contact(): Response
    {
        return $this->renderWebsitePage('contact');
    }

    public function show(string $slug): Response
    {
        abort_if(
            in_array($slug, ['home', 'features', 'about', 'contact'], true),
            404
        );

        return $this->renderWebsitePage($slug);
    }

    private function renderWebsitePage(string $slug): Response
    {
        $website = SystemSetting::getWebsiteSettings();

        $page = collect($website['pages'])->firstWhere('slug', $slug);

        abort_if($page === null, 404);

        $pageUrl = static fn (string $pageSlug): string => match ($pageSlug) {
            'home' => '/',
            'features', 'about', 'contact' => "/{$pageSlug}",
            default => "/pages/{$pageSlug}",
        };

        $website['pages'] = array_map(
            static fn (array $websitePage): array => [
                ...$websitePage,
                'url' => $pageUrl($websitePage['slug']),
            ],
            $website['pages']
        );

        $website['navigation'] = array_values(array_filter(
            $website['pages'],
            static fn (array $websitePage): bool => $websitePage['show_in_navigation']
        ));

        $website['page'] = [
            ...$page,
            'url' => $pageUrl($page['slug']),
        ];

        return Inertia::render('LandingPage/Page', [
            'website' => $website,
        ]);
    }
}
