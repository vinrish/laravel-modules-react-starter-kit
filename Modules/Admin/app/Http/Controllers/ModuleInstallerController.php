<?php

declare(strict_types=1);

namespace Modules\Admin\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Admin\Http\Requests\IndexModuleInstallerRequest;
use Modules\Admin\Http\Requests\InstallModuleRequest;
use Modules\Admin\Http\Requests\SetModuleStatusRequest;
use Modules\Admin\Http\Requests\UninstallModuleRequest;
use Modules\Admin\Services\ModuleManager;

final class ModuleInstallerController
{
    public function index(IndexModuleInstallerRequest $request, ModuleManager $moduleManager): Response
    {
        return Inertia::render('Admin/Modules/Index', [
            'modules' => $moduleManager->installedModules(),
        ]);
    }

    public function store(InstallModuleRequest $request, ModuleManager $moduleManager): RedirectResponse
    {
        $module = $moduleManager->install($request->file('module'));

        return to_route('admin.modules.index')->with(
            'success',
            "{$module} was installed and enabled. Restart long-running PHP workers and rebuild frontend assets when the module includes React pages.",
        );
    }

    public function update(SetModuleStatusRequest $request, string $module, ModuleManager $moduleManager): RedirectResponse
    {
        $enabled = $request->boolean('enabled');
        $moduleManager->setEnabled($module, $enabled);

        return to_route('admin.modules.index')->with(
            'success',
            "{$module} was ".($enabled ? 'enabled' : 'disabled').'.',
        );
    }

    public function destroy(UninstallModuleRequest $request, string $module, ModuleManager $moduleManager): RedirectResponse
    {
        $module = $moduleManager->uninstall($module);

        return to_route('admin.modules.index')->with(
            'success',
            "{$module} was uninstalled. Its database tables and data were retained; refresh route caches and restart long-running workers if needed.",
        );
    }
}
