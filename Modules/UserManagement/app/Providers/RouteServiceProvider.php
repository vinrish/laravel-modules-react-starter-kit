<?php

declare(strict_types=1);

namespace Modules\UserManagement\Providers;

use Illuminate\Foundation\Support\Providers\RouteServiceProvider as ServiceProvider;
use Illuminate\Support\Facades\Route;

final class RouteServiceProvider extends ServiceProvider
{
    private string $name = 'UserManagement';

    public function boot(): void
    {
        parent::boot();
    }

    public function map(): void
    {
        Route::middleware('web')->group(module_path($this->name, '/routes/web.php'));
        Route::middleware('web')->group(module_path($this->name, '/routes/roles.php'));
        Route::middleware('web')->group(module_path($this->name, '/routes/users.php'));
    }
}
