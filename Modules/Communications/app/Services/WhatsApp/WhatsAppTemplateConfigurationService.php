<?php

declare(strict_types=1);

namespace Modules\Communications\Services\WhatsApp;

use Modules\Communications\Models\WhatsAppTemplate;

final class WhatsAppTemplateConfigurationService
{
    /**
     * @param  array{name: string, key: string, template_name: string, language_code: string, parameter_names?: list<string>}  $data
     */
    public function create(array $data): WhatsAppTemplate
    {
        $data['parameter_names'] ??= [];

        return WhatsAppTemplate::query()->create($data);
    }

    /**
     * @param  array{name: string, key: string, template_name: string, language_code: string, parameter_names?: list<string>}  $data
     */
    public function update(WhatsAppTemplate $whatsAppTemplate, array $data): WhatsAppTemplate
    {
        $data['parameter_names'] ??= [];
        $whatsAppTemplate->update($data);

        return $whatsAppTemplate->refresh();
    }

    public function delete(WhatsAppTemplate $whatsAppTemplate): void
    {
        $whatsAppTemplate->delete();
    }
}
