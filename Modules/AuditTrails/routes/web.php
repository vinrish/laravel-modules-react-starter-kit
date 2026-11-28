<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\AuditTrails\Http\Controllers\AuditTrailsController;

Route::middleware(['auth', 'verified', 'role:admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function (): void {
        Route::get('audit-trails', [AuditTrailsController::class, 'index'])
            ->name('audittrails.index');

        Route::get('audit-trails/{activity}', [AuditTrailsController::class, 'show'])
            ->name('audittrails.show');
    });
