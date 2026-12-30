<?php

declare(strict_types=1);

namespace Modules\Admin\Providers;

use Illuminate\Support\Facades\Gate;
use Modules\Admin\Http\Controllers\DashboardController;
use Modules\Admin\Http\Controllers\WebsiteController;
use Modules\Admin\Models\SystemSetting;
use Modules\Admin\Models\WhitelistedIp;
use Modules\Admin\Policies\DashboardPolicy;
use Modules\Admin\Policies\ModuleInstallerPolicy;
use Modules\Admin\Policies\SystemSettingPolicy;
use Modules\Admin\Policies\UserPolicy;
use Modules\Admin\Policies\WebsitePolicy;
use Modules\Admin\Policies\WhitelistedIpPolicy;
use Modules\Admin\Services\ModuleManager;
use Modules\Auth\Models\User;
use Nwidart\Modules\Support\ModuleServiceProvider;

final class AdminServiceProvider extends ModuleServiceProvider
{
    /**
     * The name of the module.
     */
    protected string $name = 'Admin';

    /**
     * The lowercase version of the module name.
     */
    protected string $nameLower = 'admin';

    /**
     * Command classes to register.
     *
     * @var string[]
     */
    // protected array $commands = [];

    /**
     * Provider classes to register.
     *
     * @var string[]
     */
    protected array $providers = [
        EventServiceProvider::class,
        RouteServiceProvider::class,
    ];

    public function boot(): void
    {
        parent::boot();

        Gate::policy(User::class, UserPolicy::class);
        Gate::policy(DashboardController::class, DashboardPolicy::class);
        Gate::policy(ModuleManager::class, ModuleInstallerPolicy::class);
        Gate::policy(SystemSetting::class, SystemSettingPolicy::class);
        Gate::policy(WhitelistedIp::class, WhitelistedIpPolicy::class);
        Gate::policy(WebsiteController::class, WebsitePolicy::class);
    }

    /**
     * Define module schedules.
     *
     * @param  $schedule
     */
    // protected function configureSchedules(Schedule $schedule): void
    // {
    //     $schedule->command('inspire')->hourly();
    // }
}
