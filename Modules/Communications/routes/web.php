<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\Communications\Http\Controllers\Email\EmailGatewayController;
use Modules\Communications\Http\Controllers\Sms\SmsGatewayController;
use Modules\Communications\Http\Controllers\Sms\SmsTemplateController;
use Modules\Communications\Models\EmailGateway;
use Modules\Communications\Models\SmsGateway;
use Modules\Communications\Models\SmsTemplate;

Route::middleware(['auth', 'verified'])
    ->prefix('admin/communications/email-gateways')
    ->name('admin.communications.email-gateways.')
    ->group(function (): void {
        Route::get('/', [EmailGatewayController::class, 'index'])
            ->middleware('can:viewAny,'.EmailGateway::class)
            ->name('index');
        Route::post('/', [EmailGatewayController::class, 'store'])
            ->middleware('can:create,'.EmailGateway::class)
            ->name('store');
        Route::put('/{emailGateway}', [EmailGatewayController::class, 'update'])
            ->middleware('can:update,emailGateway')
            ->name('update');
        Route::delete('/{emailGateway}', [EmailGatewayController::class, 'destroy'])
            ->middleware('can:delete,emailGateway')
            ->name('destroy');
    });

Route::middleware(['auth', 'verified'])
    ->prefix('admin/communications/sms-gateways')
    ->name('admin.communications.sms-gateways.')
    ->group(function (): void {
        Route::get('/', [SmsGatewayController::class, 'index'])
            ->middleware('can:viewAny,'.SmsGateway::class)
            ->name('index');
        Route::post('/', [SmsGatewayController::class, 'store'])
            ->middleware('can:create,'.SmsGateway::class)
            ->name('store');
        Route::put('/{smsGateway}', [SmsGatewayController::class, 'update'])
            ->middleware('can:update,smsGateway')
            ->name('update');
        Route::delete('/{smsGateway}', [SmsGatewayController::class, 'destroy'])
            ->middleware('can:delete,smsGateway')
            ->name('destroy');
    });

Route::middleware(['auth', 'verified'])
    ->prefix('admin/communications/sms-templates')
    ->name('admin.communications.sms-templates.')
    ->group(function (): void {
        Route::get('/', [SmsTemplateController::class, 'index'])
            ->middleware('can:viewAny,'.SmsTemplate::class)
            ->name('index');
        Route::post('/', [SmsTemplateController::class, 'store'])
            ->middleware('can:create,'.SmsTemplate::class)
            ->name('store');
        Route::put('/{smsTemplate}', [SmsTemplateController::class, 'update'])
            ->middleware('can:update,smsTemplate')
            ->name('update');
        Route::delete('/{smsTemplate}', [SmsTemplateController::class, 'destroy'])
            ->middleware('can:delete,smsTemplate')
            ->name('destroy');
    });
