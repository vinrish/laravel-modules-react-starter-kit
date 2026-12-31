<?php

declare(strict_types=1);

namespace Modules\Admin\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Admin\Actions\DeleteWhitelistedIpAction;
use Modules\Admin\Actions\StoreWhitelistedIpAction;
use Modules\Admin\Actions\ToggleWhitelistedIpStatusAction;
use Modules\Admin\Actions\UpdateSystemSettingsAction;
use Modules\Admin\Actions\UpdateWhitelistedIpAction;
use Modules\Admin\DataTransferObjects\WhitelistedIpData;
use Modules\Admin\Http\Requests\DeleteWhitelistedIpRequest;
use Modules\Admin\Http\Requests\IndexSystemSettingRequest;
use Modules\Admin\Http\Requests\StoreWhitelistedIpRequest;
use Modules\Admin\Http\Requests\ToggleIpWhitelistRequest;
use Modules\Admin\Http\Requests\ToggleWhitelistedIpStatusRequest;
use Modules\Admin\Http\Requests\UpdateSystemSettingsRequest;
use Modules\Admin\Http\Requests\UpdateWhitelistedIpRequest;
use Modules\Admin\Models\SystemSetting;
use Modules\Admin\Models\WhitelistedIp;
use Modules\Admin\Services\ModuleManager;
use Modules\Admin\Services\SystemSettingService;
use Modules\Auth\Models\User;

final readonly class SystemSettingController
{
    public function __construct(
        private ModuleManager $moduleManager,
        private SystemSettingService $systemSettingService,
        private UpdateSystemSettingsAction $updateSystemSettingsAction,
        private StoreWhitelistedIpAction $storeWhitelistedIpAction,
        private UpdateWhitelistedIpAction $updateWhitelistedIpAction,
        private DeleteWhitelistedIpAction $deleteWhitelistedIpAction,
        private ToggleWhitelistedIpStatusAction $toggleWhitelistedIpStatusAction,
    ) {}

    /**
     * Display the system settings hub with tabbed sections.
     */
    public function index(IndexSystemSettingRequest $request): Response
    {
        /** @var array{search?: ?string, status?: ?string} $filters */
        $filters = [
            'search' => $request->query('search'),
            'status' => $request->query('status'),
        ];

        return Inertia::render('Admin/Settings/Index', [
            'settings' => $this->systemSettingService->getSettings(),
            'googleLoginConfigured' => filled(config('services.google.client_id'))
                && filled(config('services.google.client_secret')),
            'sidebarModules' => $this->moduleManager->adminNavigationModules(),
            'sidebarNavigation' => $this->moduleManager->adminSidebarNavigation(),
            'whitelistedIps' => $this->systemSettingService->getPaginatedWhitelistedIps($filters),
            'stats' => $this->systemSettingService->getStats(),
            'languages' => $this->systemSettingService->getAvailableLanguages(),
            'timezones' => $this->systemSettingService->getAvailableTimezones(),
            'currentIp' => $request->ip() ?? '127.0.0.1',
            'filters' => $filters,
        ]);
    }

    /**
     * Update global system settings (Theme, Localization, Security).
     */
    public function update(UpdateSystemSettingsRequest $request): RedirectResponse
    {
        $this->updateSystemSettingsAction->handle($request->validated());

        return back()->with('success', 'System settings saved successfully.');
    }

    /**
     * Store a new whitelisted IP address or subnet.
     */
    public function storeIp(StoreWhitelistedIpRequest $request): RedirectResponse
    {
        /** @var User|null $user */
        $user = $request->user();

        $this->storeWhitelistedIpAction->handle(
            WhitelistedIpData::fromRequest($request),
            $user
        );

        return back()->with('success', 'IP address added to whitelist successfully.');
    }

    /**
     * Update an existing whitelisted IP address record.
     */
    public function updateIp(WhitelistedIp $whitelistedIp, UpdateWhitelistedIpRequest $request): RedirectResponse
    {
        $this->updateWhitelistedIpAction->handle(
            $whitelistedIp,
            WhitelistedIpData::fromRequest($request)
        );

        return back()->with('success', 'Whitelisted IP entry updated successfully.');
    }

    /**
     * Remove an IP address from the whitelist.
     */
    public function destroyIp(DeleteWhitelistedIpRequest $request, WhitelistedIp $whitelistedIp): RedirectResponse
    {
        $this->deleteWhitelistedIpAction->handle($whitelistedIp);

        return back()->with('success', 'IP address removed from whitelist.');
    }

    /**
     * Toggle the active status of a whitelisted IP.
     */
    public function toggleIpStatus(ToggleWhitelistedIpStatusRequest $request, WhitelistedIp $whitelistedIp): RedirectResponse
    {
        $updated = $this->toggleWhitelistedIpStatusAction->handle($whitelistedIp);
        $statusText = $updated->is_active ? 'activated' : 'deactivated';

        return back()->with('success', "IP address {$updated->ip_address} {$statusText}.");
    }

    /**
     * Toggle global IP whitelisting enforcement.
     */
    public function toggleIpWhitelist(ToggleIpWhitelistRequest $request): RedirectResponse
    {
        $enabled = $request->boolean('enabled');
        SystemSetting::set('ip_whitelist_enabled', $enabled, 'security', 'boolean');

        $status = $enabled ? 'enabled' : 'disabled';

        return back()->with('success', "IP whitelist access enforcement {$status}.");
    }
}
