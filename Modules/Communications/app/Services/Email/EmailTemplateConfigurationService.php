<?php

declare(strict_types=1);

namespace Modules\Communications\Services\Email;

use Modules\Communications\Models\EmailTemplate;

final class EmailTemplateConfigurationService
{
    /**
     * @param  array{name: string, key: string, subject: string, body: string}  $data
     */
    public function create(array $data): EmailTemplate
    {
        return EmailTemplate::query()->create($data);
    }

    /**
     * @param  array{name: string, key: string, subject: string, body: string}  $data
     */
    public function update(EmailTemplate $emailTemplate, array $data): EmailTemplate
    {
        $emailTemplate->update($data);

        return $emailTemplate->refresh();
    }

    public function delete(EmailTemplate $emailTemplate): void
    {
        $emailTemplate->delete();
    }
}
