<?php

declare(strict_types=1);

namespace Modules\UserManagement\Providers;

use Illuminate\Routing\Router;
use Illuminate\Support\Facades\Gate;
use Modules\Auth\Models\User;
use Modules\Auth\Providers\EventServiceProvider;
use Modules\Role\Policies\RolePolicy;
use Modules\UserManagement\Policies\UserPolicy;
use Nwidart\Modules\Support\ModuleServiceProvider;
use Spatie\Permission\Middleware\PermissionMiddleware;
use Spatie\Permission\Middleware\RoleMiddleware;
use Spatie\Permission\Middleware\RoleOrPermissionMiddleware;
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

        $this->registerMiddlewareAliases();
        Gate::policy(User::class, UserPolicy::class);
        Gate::policy(Role::class, RolePolicy::class);
    }

    private function registerMiddlewareAliases(): void
    {
        /** @var Router $router */
        $router = $this->app->make(Router::class);

        $router->aliasMiddleware('role', RoleMiddleware::class);
        $router->aliasMiddleware('permission', PermissionMiddleware::class);
        $router->aliasMiddleware('role_or_permission', RoleOrPermissionMiddleware::class);
    }
}
