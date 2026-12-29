<?php

declare(strict_types=1);

namespace Modules\LandingPage\Providers;

use Illuminate\Support\Facades\Gate;
use Modules\LandingPage\Http\Controllers\LandingPageController;
use Modules\LandingPage\Policies\LandingPagePolicy;
use Nwidart\Modules\Support\ModuleServiceProvider;

final class LandingPageServiceProvider extends ModuleServiceProvider
{
    /**
     * The name of the module.
     */
    protected string $name = 'LandingPage';

    /**
     * The lowercase version of the module name.
     */
    protected string $nameLower = 'landingpage';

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

        Gate::policy(LandingPageController::class, LandingPagePolicy::class);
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
