<?php

declare(strict_types=1);

namespace Modules\Role\Providers;

use Illuminate\Routing\Router;
use Illuminate\Support\Facades\Gate;
use Modules\Role\Policies\RolePolicy;
use Nwidart\Modules\Support\ModuleServiceProvider;
use Spatie\Permission\Middleware\PermissionMiddleware;
use Spatie\Permission\Middleware\RoleMiddleware;
use Spatie\Permission\Middleware\RoleOrPermissionMiddleware;
use Spatie\Permission\Models\Role;

final class RoleServiceProvider extends ModuleServiceProvider
{
    /**
     * The name of the module.
     */
    protected string $name = 'Role';

    /**
     * The lowercase version of the module name.
     */
    protected string $nameLower = 'role';

    /**
     * Provider classes to register.
     *
     * @var string[]
     */
    protected array $providers = [
        EventServiceProvider::class,
        RouteServiceProvider::class,
    ];

    /**
     * Boot the module service provider.
     */
    public function boot(): void
    {
        parent::boot();

        $this->registerMiddlewareAliases();
        Gate::policy(Role::class, RolePolicy::class);
    }

    /**
     * Register the spatie role/permission middleware aliases.
     */
    private function registerMiddlewareAliases(): void
    {
        /** @var Router $router */
        $router = $this->app->make(Router::class);

        $router->aliasMiddleware('role', RoleMiddleware::class);
        $router->aliasMiddleware('permission', PermissionMiddleware::class);
        $router->aliasMiddleware('role_or_permission', RoleOrPermissionMiddleware::class);
    }
}
