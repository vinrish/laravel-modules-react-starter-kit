<?php

declare(strict_types=1);

namespace Modules\AuditTrails\Providers;

use Illuminate\Support\Facades\Gate;
use Modules\AuditTrails\Policies\AuditTrailPolicy;
use Nwidart\Modules\Support\ModuleServiceProvider;
use Spatie\Activitylog\Models\Activity;

final class AuditTrailsServiceProvider extends ModuleServiceProvider
{
    /**
     * The name of the module.
     */
    protected string $name = 'AuditTrails';

    /**
     * The lowercase version of the module name.
     */
    protected string $nameLower = 'audittrails';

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

        Gate::policy(Activity::class, AuditTrailPolicy::class);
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
