<?php

declare(strict_types=1);

namespace Modules\Communications\Http\Controllers\Email;

use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Communications\Enums\EmailEncryption;
use Modules\Communications\Http\Requests\Email\StoreEmailGatewayRequest;
use Modules\Communications\Http\Requests\Email\UpdateEmailGatewayRequest;
use Modules\Communications\Models\EmailGateway;
use Modules\Communications\Services\Email\EmailGatewayConfigurationService;

final readonly class EmailGatewayController
{
    public function __construct(private EmailGatewayConfigurationService $configurationService) {}

    public function index(): Response
    {
        return Inertia::render('Communications/EmailGateways/Index', [
            'emailGateways' => EmailGateway::query()
                ->orderByDesc('is_default')
                ->orderBy('name')
                ->get()
                ->map(static fn (EmailGateway $emailGateway): array => [
                    'id' => $emailGateway->getKey(),
                    'name' => $emailGateway->name,
                    'host' => $emailGateway->host,
                    'port' => $emailGateway->port,
                    'encryption' => $emailGateway->encryption->value,
                    'username' => $emailGateway->username,
                    'fromAddress' => $emailGateway->from_address,
                    'fromName' => $emailGateway->from_name,
                    'enabled' => $emailGateway->is_enabled,
                    'default' => $emailGateway->is_default,
                    'passwordConfigured' => $emailGateway->password !== null,
                ])
                ->all(),
            'encryptionMethods' => array_map(static fn (EmailEncryption $encryption): array => [
                'value' => $encryption->value,
                'label' => $encryption->label(),
            ], EmailEncryption::cases()),
        ]);
    }

    public function store(StoreEmailGatewayRequest $request): RedirectResponse
    {
        $this->configurationService->create($request->validated());

        return back()->with('success', 'Email gateway added successfully.');
    }

    public function update(UpdateEmailGatewayRequest $request, EmailGateway $emailGateway): RedirectResponse
    {
        $this->configurationService->update($emailGateway, $request->validated());

        return back()->with('success', 'Email gateway updated successfully.');
    }

    public function destroy(EmailGateway $emailGateway): RedirectResponse
    {
        $this->configurationService->delete($emailGateway);

        return back()->with('success', 'Email gateway removed successfully.');
    }
}
