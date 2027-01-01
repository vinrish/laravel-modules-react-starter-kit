<?php

declare(strict_types=1);

namespace Modules\Communications\Http\Controllers\Email;

use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Communications\Http\Requests\Email\StoreEmailTemplateRequest;
use Modules\Communications\Http\Requests\Email\UpdateEmailTemplateRequest;
use Modules\Communications\Models\EmailTemplate;
use Modules\Communications\Services\Email\EmailTemplateConfigurationService;

final readonly class EmailTemplateController
{
    public function __construct(private EmailTemplateConfigurationService $configurationService) {}

    public function index(): Response
    {
        return Inertia::render('Communications/EmailTemplates/Index', [
            'templates' => EmailTemplate::query()
                ->orderBy('name')
                ->get()
                ->map(static fn (EmailTemplate $emailTemplate): array => [
                    'id' => $emailTemplate->getKey(),
                    'name' => $emailTemplate->name,
                    'key' => $emailTemplate->key,
                    'subject' => $emailTemplate->subject,
                    'body' => $emailTemplate->body,
                    'variables' => $emailTemplate->variables(),
                ])
                ->all(),
        ]);
    }

    public function store(StoreEmailTemplateRequest $request): RedirectResponse
    {
        $this->configurationService->create($request->validated());

        return back()->with('success', 'Email template added successfully.');
    }

    public function update(UpdateEmailTemplateRequest $request, EmailTemplate $emailTemplate): RedirectResponse
    {
        $this->configurationService->update($emailTemplate, $request->validated());

        return back()->with('success', 'Email template updated successfully.');
    }

    public function destroy(EmailTemplate $emailTemplate): RedirectResponse
    {
        $this->configurationService->delete($emailTemplate);

        return back()->with('success', 'Email template removed successfully.');
    }
}
