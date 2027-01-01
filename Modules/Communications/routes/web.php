<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Modules\Communications\Http\Controllers\Email\EmailGatewayController;
use Modules\Communications\Http\Controllers\Email\EmailInboxController;
use Modules\Communications\Http\Controllers\Email\EmailTemplateController;
use Modules\Communications\Http\Controllers\Email\EmailWebhookController;
use Modules\Communications\Http\Controllers\Sms\SmsGatewayController;
use Modules\Communications\Http\Controllers\Sms\SmsInboxController;
use Modules\Communications\Http\Controllers\Sms\SmsTemplateController;
use Modules\Communications\Http\Controllers\Sms\SmsWebhookController;
use Modules\Communications\Http\Controllers\WhatsApp\WhatsAppGatewayController;
use Modules\Communications\Http\Controllers\WhatsApp\WhatsAppInboxController;
use Modules\Communications\Http\Controllers\WhatsApp\WhatsAppTemplateController;
use Modules\Communications\Http\Controllers\WhatsApp\WhatsAppWebhookController;
use Modules\Communications\Models\EmailGateway;
use Modules\Communications\Models\EmailTemplate;
use Modules\Communications\Models\SmsGateway;
use Modules\Communications\Models\SmsTemplate;
use Modules\Communications\Models\WhatsAppGateway;
use Modules\Communications\Models\WhatsAppTemplate;

Route::get('/webhooks/whatsapp', [WhatsAppWebhookController::class, 'verify'])
    ->name('webhooks.whatsapp.verify');
Route::post('/webhooks/whatsapp', [WhatsAppWebhookController::class, 'receive'])
    ->name('webhooks.whatsapp.receive');
Route::post('/webhooks/communications/email/{emailGateway}/{token}', [EmailWebhookController::class, 'receive'])
    ->whereNumber('emailGateway')
    ->where('token', '[a-f0-9]{64}')
    ->middleware('throttle:60,1')
    ->name('webhooks.email.receive');
Route::post('/webhooks/communications/sms/{smsGateway}/{token}', [SmsWebhookController::class, 'receive'])
    ->whereNumber('smsGateway')
    ->where('token', '[a-f0-9]{64}')
    ->middleware('throttle:60,1')
    ->name('webhooks.sms.receive');

Route::middleware(['auth', 'verified'])
    ->prefix('admin/communications/email-templates')
    ->name('admin.communications.email-templates.')
    ->group(function (): void {
        Route::get('/', [EmailTemplateController::class, 'index'])
            ->middleware('can:viewAny,'.EmailTemplate::class)
            ->name('index');
        Route::post('/', [EmailTemplateController::class, 'store'])
            ->middleware('can:create,'.EmailTemplate::class)
            ->name('store');
        Route::put('/{emailTemplate}', [EmailTemplateController::class, 'update'])
            ->middleware('can:update,emailTemplate')
            ->name('update');
        Route::delete('/{emailTemplate}', [EmailTemplateController::class, 'destroy'])
            ->middleware('can:delete,emailTemplate')
            ->name('destroy');
    });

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
    ->prefix('admin/communications/email-inbox')
    ->name('admin.communications.email-inbox.')
    ->group(function (): void {
        Route::get('/', [EmailInboxController::class, 'index'])
            ->middleware('can:viewAny,'.EmailGateway::class)
            ->name('index');
        Route::post('/reply', [EmailInboxController::class, 'reply'])
            ->middleware('can:reply,'.EmailGateway::class)
            ->name('reply');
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

Route::middleware(['auth', 'verified'])
    ->prefix('admin/communications/sms-inbox')
    ->name('admin.communications.sms-inbox.')
    ->group(function (): void {
        Route::get('/', [SmsInboxController::class, 'index'])
            ->middleware('can:viewAny,'.SmsGateway::class)
            ->name('index');
        Route::post('/reply', [SmsInboxController::class, 'reply'])
            ->middleware('can:reply,'.SmsGateway::class)
            ->name('reply');
    });

Route::middleware(['auth', 'verified'])
    ->prefix('admin/communications/whatsapp-gateways')
    ->name('admin.communications.whatsapp-gateways.')
    ->group(function (): void {
        Route::get('/', [WhatsAppGatewayController::class, 'index'])
            ->middleware('can:viewAny,'.WhatsAppGateway::class)
            ->name('index');
        Route::post('/', [WhatsAppGatewayController::class, 'store'])
            ->middleware('can:create,'.WhatsAppGateway::class)
            ->name('store');
        Route::put('/{whatsAppGateway}', [WhatsAppGatewayController::class, 'update'])
            ->middleware('can:update,whatsAppGateway')
            ->name('update');
        Route::delete('/{whatsAppGateway}', [WhatsAppGatewayController::class, 'destroy'])
            ->middleware('can:delete,whatsAppGateway')
            ->name('destroy');
    });

Route::middleware(['auth', 'verified'])
    ->prefix('admin/communications/whatsapp-inbox')
    ->name('admin.communications.whatsapp-inbox.')
    ->group(function (): void {
        Route::get('/', [WhatsAppInboxController::class, 'index'])
            ->middleware('can:viewAny,'.WhatsAppGateway::class)
            ->name('index');
        Route::post('/reply', [WhatsAppInboxController::class, 'reply'])
            ->middleware('can:reply,'.WhatsAppGateway::class)
            ->name('reply');
    });

Route::middleware(['auth', 'verified'])
    ->prefix('admin/communications/whatsapp-templates')
    ->name('admin.communications.whatsapp-templates.')
    ->group(function (): void {
        Route::get('/', [WhatsAppTemplateController::class, 'index'])
            ->middleware('can:viewAny,'.WhatsAppTemplate::class)
            ->name('index');
        Route::post('/', [WhatsAppTemplateController::class, 'store'])
            ->middleware('can:create,'.WhatsAppTemplate::class)
            ->name('store');
        Route::put('/{whatsAppTemplate}', [WhatsAppTemplateController::class, 'update'])
            ->middleware('can:update,whatsAppTemplate')
            ->name('update');
        Route::delete('/{whatsAppTemplate}', [WhatsAppTemplateController::class, 'destroy'])
            ->middleware('can:delete,whatsAppTemplate')
            ->name('destroy');
    });
