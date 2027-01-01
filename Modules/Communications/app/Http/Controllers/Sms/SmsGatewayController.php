<?php

declare(strict_types=1);

namespace Modules\Communications\Http\Controllers\Sms;

use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Communications\Enums\SmsGatewayProvider;
use Modules\Communications\Http\Requests\Sms\StoreSmsGatewayRequest;
use Modules\Communications\Http\Requests\Sms\UpdateSmsGatewayRequest;
use Modules\Communications\Models\SmsGateway;
use Modules\Communications\Services\Sms\SmsGatewayConfigurationService;

final readonly class SmsGatewayController
{
    public function __construct(private SmsGatewayConfigurationService $configurationService) {}

    public function index(): Response
    {
        return Inertia::render('Communications/SmsGateways/Index', [
            'smsGateways' => SmsGateway::query()
                ->orderByDesc('is_default')
                ->orderBy('name')
                ->get()
                ->map(static fn (SmsGateway $smsGateway): array => [
                    'id' => $smsGateway->getKey(),
                    'name' => $smsGateway->name,
                    'provider' => $smsGateway->provider->value,
                    'enabled' => $smsGateway->is_enabled,
                    'default' => $smsGateway->is_default,
                    'credentialsConfigured' => $smsGateway->credentials !== [],
                ])
                ->all(),
            'providers' => array_map(static fn (SmsGatewayProvider $provider): array => [
                'value' => $provider->value,
                'label' => $provider->label(),
                'credentialFields' => $provider->credentialFields(),
            ], SmsGatewayProvider::cases()),
        ]);
    }

    public function store(StoreSmsGatewayRequest $request): RedirectResponse
    {
        $this->configurationService->create($request->validated());

        return back()->with('success', 'SMS gateway added successfully.');
    }

    public function update(UpdateSmsGatewayRequest $request, SmsGateway $smsGateway): RedirectResponse
    {
        $this->configurationService->update($smsGateway, $request->validated());

        return back()->with('success', 'SMS gateway updated successfully.');
    }

    public function destroy(SmsGateway $smsGateway): RedirectResponse
    {
        $this->configurationService->delete($smsGateway);

        return back()->with('success', 'SMS gateway removed successfully.');
    }
}
