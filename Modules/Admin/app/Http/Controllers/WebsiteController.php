<?php

declare(strict_types=1);

namespace Modules\Admin\Http\Controllers;

use Illuminate\Database\DatabaseManager;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Admin\Http\Requests\UpdateWebsiteRequest;
use Modules\Admin\Models\SystemSetting;

final readonly class WebsiteController
{
    public function __construct(private DatabaseManager $database) {}

    public function index(): Response
    {
        return Inertia::render('Admin/Website/Index', [
            'website' => SystemSetting::getWebsiteSettings(),
        ]);
    }

    public function update(UpdateWebsiteRequest $request): RedirectResponse
    {
        $website = $request->validated();

        $this->database->transaction(function () use ($website): void {
            foreach (['site_name', 'site_tagline', 'contact_email', 'contact_phone'] as $key) {
                SystemSetting::set($key, $website[$key] ?? '', 'website', 'string');
            }

            SystemSetting::set(SystemSetting::WEBSITE_PAGES_KEY, $website['pages'], 'website', 'json');
        });

        return to_route('admin.website.index')->with('success', 'Website content saved successfully.');
    }

    public function storeImage(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp,gif', 'max:5120'],
        ]);

        $path = $validated['image']->storePublicly('website', ['disk' => 'public']);
        abort_if($path === false, 500, 'Unable to store the image.');

        $url = Storage::disk('public')->url($path);

        if (config('filesystems.disks.public.driver') === 'local') {
            $url = parse_url($url, PHP_URL_PATH) ?: $url;
        }

        return response()->json(['url' => $url]);
    }
}
