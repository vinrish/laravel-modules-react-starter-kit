<?php

declare(strict_types=1);

namespace Modules\Communications\Providers;

use Illuminate\Support\Facades\Gate;
use Modules\Communications\Contracts\EmailSender;
use Modules\Communications\Contracts\SmsSender;
use Modules\Communications\Contracts\WhatsAppSender;
use Modules\Communications\Models\EmailGateway;
use Modules\Communications\Models\EmailTemplate;
use Modules\Communications\Models\SmsGateway;
use Modules\Communications\Models\SmsTemplate;
use Modules\Communications\Models\WhatsAppGateway;
use Modules\Communications\Models\WhatsAppTemplate;
use Modules\Communications\Policies\EmailGatewayPolicy;
use Modules\Communications\Policies\EmailTemplatePolicy;
use Modules\Communications\Policies\SmsGatewayPolicy;
use Modules\Communications\Policies\SmsTemplatePolicy;
use Modules\Communications\Policies\WhatsAppGatewayPolicy;
use Modules\Communications\Policies\WhatsAppTemplatePolicy;
use Modules\Communications\Services\Email\EmailService;
use Modules\Communications\Services\Sms\SmsService;
use Modules\Communications\Services\WhatsApp\WhatsAppService;
use Nwidart\Modules\Support\ModuleServiceProvider;

final class CommunicationsServiceProvider extends ModuleServiceProvider
{
    protected string $name = 'Communications';

    protected string $nameLower = 'communications';

    protected array $providers = [
        RouteServiceProvider::class,
    ];

    public function register(): void
    {
        parent::register();

        $this->app->bind(EmailSender::class, EmailService::class);
        $this->app->bind(SmsSender::class, SmsService::class);
        $this->app->bind(WhatsAppSender::class, WhatsAppService::class);
    }

    public function boot(): void
    {
        parent::boot();

        Gate::policy(EmailGateway::class, EmailGatewayPolicy::class);
        Gate::policy(EmailTemplate::class, EmailTemplatePolicy::class);
        Gate::policy(SmsGateway::class, SmsGatewayPolicy::class);
        Gate::policy(SmsTemplate::class, SmsTemplatePolicy::class);
        Gate::policy(WhatsAppGateway::class, WhatsAppGatewayPolicy::class);
        Gate::policy(WhatsAppTemplate::class, WhatsAppTemplatePolicy::class);
    }
}
