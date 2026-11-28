<?php

use Illuminate\Support\Facades\Route;
use Modules\AuditTrails\Http\Controllers\AuditTrailsController;

Route::middleware(['auth:sanctum'])->prefix('v1')->group(function () {
    Route::apiResource('audittrails', AuditTrailsController::class)->names('audittrails');
});
