<?php

declare(strict_types=1);

namespace Modules\Communications\Http\Controllers\Sms;

use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Communications\Http\Requests\Sms\StoreSmsTemplateRequest;
use Modules\Communications\Http\Requests\Sms\UpdateSmsTemplateRequest;
use Modules\Communications\Models\SmsTemplate;
use Modules\Communications\Services\Sms\SmsTemplateConfigurationService;

final readonly class SmsTemplateController
{
    public function __construct(private SmsTemplateConfigurationService $configurationService) {}

    public function index(): Response
    {
        return Inertia::render('Communications/SmsTemplates/Index', [
            'templates' => SmsTemplate::query()
                ->orderBy('name')
                ->get()
                ->map(static fn (SmsTemplate $smsTemplate): array => [
                    'id' => $smsTemplate->getKey(),
                    'name' => $smsTemplate->name,
                    'key' => $smsTemplate->key,
                    'body' => $smsTemplate->body,
                    'variables' => $smsTemplate->variables(),
                ])
                ->all(),
        ]);
    }

    public function store(StoreSmsTemplateRequest $request): RedirectResponse
    {
        $this->configurationService->create($request->validated());

        return back()->with('success', 'SMS template added successfully.');
    }

    public function update(UpdateSmsTemplateRequest $request, SmsTemplate $smsTemplate): RedirectResponse
    {
        $this->configurationService->update($smsTemplate, $request->validated());

        return back()->with('success', 'SMS template updated successfully.');
    }

    public function destroy(SmsTemplate $smsTemplate): RedirectResponse
    {
        $this->configurationService->delete($smsTemplate);

        return back()->with('success', 'SMS template removed successfully.');
    }
}
