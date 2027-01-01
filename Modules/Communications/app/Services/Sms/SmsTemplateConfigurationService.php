<?php

declare(strict_types=1);

namespace Modules\Communications\Services\Sms;

use Modules\Communications\Models\SmsTemplate;

final class SmsTemplateConfigurationService
{
    /**
     * @param  array{name: string, key: string, body: string}  $data
     */
    public function create(array $data): SmsTemplate
    {
        return SmsTemplate::query()->create($data);
    }

    /**
     * @param  array{name: string, key: string, body: string}  $data
     */
    public function update(SmsTemplate $smsTemplate, array $data): SmsTemplate
    {
        $smsTemplate->update($data);

        return $smsTemplate->refresh();
    }

    public function delete(SmsTemplate $smsTemplate): void
    {
        $smsTemplate->delete();
    }
}
