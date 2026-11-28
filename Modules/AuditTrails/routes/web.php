<?php

use Illuminate\Support\Facades\Route;
use Modules\AuditTrails\Http\Controllers\AuditTrailsController;

Route::middleware(['auth', 'verified'])->group(function () {
    Route::resource('audittrails', AuditTrailsController::class)->names('audittrails');
});
