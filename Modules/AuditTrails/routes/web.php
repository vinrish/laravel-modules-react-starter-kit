<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\AuditTrails\Http\Controllers\AuditTrailsController;
use Spatie\Activitylog\Models\Activity;

Route::middleware(['auth', 'verified'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function (): void {
        Route::get('audit-trails', [AuditTrailsController::class, 'index'])
            ->middleware('can:viewAny,'.Activity::class)
            ->name('audittrails.index');

        Route::get('audit-trails/{activity}', [AuditTrailsController::class, 'show'])
            ->middleware('can:view,activity')
            ->name('audittrails.show');
    });
