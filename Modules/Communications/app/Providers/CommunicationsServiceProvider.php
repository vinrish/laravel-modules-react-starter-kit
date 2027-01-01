<?php

declare(strict_types=1);

namespace Modules\Communications\Providers;

use Illuminate\Support\Facades\Gate;
use Modules\Communications\Contracts\SmsSender;
use Modules\Communications\Models\SmsGateway;
use Modules\Communications\Models\SmsTemplate;
use Modules\Communications\Policies\SmsGatewayPolicy;
use Modules\Communications\Policies\SmsTemplatePolicy;
use Modules\Communications\Services\Sms\SmsService;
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

        $this->app->bind(SmsSender::class, SmsService::class);
    }

    public function boot(): void
    {
        parent::boot();

        Gate::policy(SmsGateway::class, SmsGatewayPolicy::class);
        Gate::policy(SmsTemplate::class, SmsTemplatePolicy::class);
    }
}
