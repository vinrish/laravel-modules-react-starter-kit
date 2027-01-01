<?php

declare(strict_types=1);

namespace Modules\UserManagement\Providers;

use Illuminate\Support\Facades\Gate;
use Modules\Auth\Models\User;
use Modules\Auth\Providers\EventServiceProvider;
use Modules\Role\Policies\RolePolicy;
use Modules\UserManagement\Policies\UserPolicy;
use Nwidart\Modules\Support\ModuleServiceProvider;
use Spatie\Permission\Models\Role;

final class UserManagementServiceProvider extends ModuleServiceProvider
{
    protected string $name = 'UserManagement';

    protected string $nameLower = 'usermanagement';

    /**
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
        Gate::policy(Role::class, RolePolicy::class);
    }
}
