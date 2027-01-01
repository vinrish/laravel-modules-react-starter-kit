<?php

declare(strict_types=1);

namespace Modules\Communications\Http\Controllers\WhatsApp;

use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Communications\Http\Requests\WhatsApp\StoreWhatsAppTemplateRequest;
use Modules\Communications\Http\Requests\WhatsApp\UpdateWhatsAppTemplateRequest;
use Modules\Communications\Models\WhatsAppTemplate;
use Modules\Communications\Services\WhatsApp\WhatsAppTemplateConfigurationService;

final readonly class WhatsAppTemplateController
{
    public function __construct(private WhatsAppTemplateConfigurationService $configurationService) {}

    public function index(): Response
    {
        return Inertia::render('Communications/WhatsAppTemplates/Index', [
            'templates' => WhatsAppTemplate::query()
                ->orderBy('name')
                ->get()
                ->map(static fn (WhatsAppTemplate $whatsAppTemplate): array => [
                    'id' => $whatsAppTemplate->getKey(),
                    'name' => $whatsAppTemplate->name,
                    'key' => $whatsAppTemplate->key,
                    'templateName' => $whatsAppTemplate->template_name,
                    'languageCode' => $whatsAppTemplate->language_code,
                    'parameterNames' => $whatsAppTemplate->parameter_names,
                ])
                ->all(),
        ]);
    }

    public function store(StoreWhatsAppTemplateRequest $request): RedirectResponse
    {
        $this->configurationService->create($request->validated());

        return back()->with('success', 'WhatsApp template added successfully.');
    }

    public function update(UpdateWhatsAppTemplateRequest $request, WhatsAppTemplate $whatsAppTemplate): RedirectResponse
    {
        $this->configurationService->update($whatsAppTemplate, $request->validated());

        return back()->with('success', 'WhatsApp template updated successfully.');
    }

    public function destroy(WhatsAppTemplate $whatsAppTemplate): RedirectResponse
    {
        $this->configurationService->delete($whatsAppTemplate);

        return back()->with('success', 'WhatsApp template removed successfully.');
    }
}
