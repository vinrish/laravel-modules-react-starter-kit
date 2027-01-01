<?php

declare(strict_types=1);

use Illuminate\Routing\Router;
use Spatie\Permission\Middleware\PermissionMiddleware;
use Spatie\Permission\Middleware\RoleMiddleware;
use Spatie\Permission\Middleware\RoleOrPermissionMiddleware;

it('registers shared permission middleware aliases', function (): void {
    $middlewareAliases = $this->app->make(Router::class)->getMiddleware();

    expect($middlewareAliases['role'] ?? null)->toBe(RoleMiddleware::class)
        ->and($middlewareAliases['permission'] ?? null)->toBe(PermissionMiddleware::class)
        ->and($middlewareAliases['role_or_permission'] ?? null)->toBe(RoleOrPermissionMiddleware::class);
});
