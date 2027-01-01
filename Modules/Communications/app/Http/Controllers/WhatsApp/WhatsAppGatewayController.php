<?php

declare(strict_types=1);

namespace Modules\Communications\Http\Controllers\WhatsApp;

use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Communications\Http\Requests\WhatsApp\StoreWhatsAppGatewayRequest;
use Modules\Communications\Http\Requests\WhatsApp\UpdateWhatsAppGatewayRequest;
use Modules\Communications\Models\WhatsAppGateway;
use Modules\Communications\Services\WhatsApp\WhatsAppGatewayConfigurationService;

final readonly class WhatsAppGatewayController
{
    public function __construct(private WhatsAppGatewayConfigurationService $configurationService) {}

    public function index(): Response
    {
        return Inertia::render('Communications/WhatsAppGateways/Index', [
            'whatsAppGateways' => WhatsAppGateway::query()
                ->orderByDesc('is_default')
                ->orderBy('name')
                ->get()
                ->map(static fn (WhatsAppGateway $whatsAppGateway): array => [
                    'id' => $whatsAppGateway->getKey(),
                    'name' => $whatsAppGateway->name,
                    'phoneNumberId' => $whatsAppGateway->phone_number_id,
                    'enabled' => $whatsAppGateway->is_enabled,
                    'default' => $whatsAppGateway->is_default,
                    'accessTokenConfigured' => $whatsAppGateway->access_token !== '',
                    'appSecretConfigured' => filled($whatsAppGateway->app_secret),
                    'webhookVerifyTokenConfigured' => filled($whatsAppGateway->webhook_verify_token),
                ])
                ->all(),
        ]);
    }

    public function store(StoreWhatsAppGatewayRequest $request): RedirectResponse
    {
        $this->configurationService->create($request->validated());

        return back()->with('success', 'WhatsApp gateway added successfully.');
    }

    public function update(UpdateWhatsAppGatewayRequest $request, WhatsAppGateway $whatsAppGateway): RedirectResponse
    {
        $this->configurationService->update($whatsAppGateway, $request->validated());

        return back()->with('success', 'WhatsApp gateway updated successfully.');
    }

    public function destroy(WhatsAppGateway $whatsAppGateway): RedirectResponse
    {
        $this->configurationService->delete($whatsAppGateway);

        return back()->with('success', 'WhatsApp gateway removed successfully.');
    }
}
