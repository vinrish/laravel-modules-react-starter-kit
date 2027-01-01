<?php

declare(strict_types=1);

namespace Modules\Communications\Services\WhatsApp;

use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Modules\Communications\Models\WhatsAppGateway;

final class WhatsAppGatewayConfigurationService
{
    /**
     * @param  array{name: string, phone_number_id: string, access_token: string, app_secret?: ?string, webhook_verify_token?: ?string, is_enabled: bool, is_default: bool}  $data
     */
    public function create(array $data): WhatsAppGateway
    {
        return DB::transaction(function () use ($data): WhatsAppGateway {
            $attributes = $this->attributes($data);

            if ($attributes['is_default']) {
                WhatsAppGateway::query()->lockForUpdate()->get(['id']);
                WhatsAppGateway::query()->update(['is_default' => false]);
            }

            return WhatsAppGateway::query()->create($attributes);
        });
    }

    /**
     * @param  array{name: string, phone_number_id: string, access_token?: ?string, app_secret?: ?string, webhook_verify_token?: ?string, is_enabled: bool, is_default: bool}  $data
     */
    public function update(WhatsAppGateway $whatsAppGateway, array $data): WhatsAppGateway
    {
        return DB::transaction(function () use ($whatsAppGateway, $data): WhatsAppGateway {
            $attributes = $this->attributes($data);

            foreach (['access_token', 'app_secret', 'webhook_verify_token'] as $secret) {
                $attributes[$secret] = filled($data[$secret] ?? null)
                    ? $data[$secret]
                    : $whatsAppGateway->{$secret};
            }

            if ($attributes['is_default']) {
                WhatsAppGateway::query()->lockForUpdate()->get(['id']);
                WhatsAppGateway::query()->where('id', '!=', $whatsAppGateway->getKey())->update(['is_default' => false]);
            }

            $whatsAppGateway->update($attributes);

            return $whatsAppGateway->refresh();
        });
    }

    public function delete(WhatsAppGateway $whatsAppGateway): void
    {
        DB::transaction(function () use ($whatsAppGateway): void {
            $wasDefault = $whatsAppGateway->is_default;
            $whatsAppGateway->delete();

            if ($wasDefault) {
                $replacement = WhatsAppGateway::query()
                    ->where('is_enabled', true)
                    ->oldest('id')
                    ->first();

                $replacement?->update(['is_default' => true]);
            }
        });
    }

    /**
     * @param  array{name: string, phone_number_id: string, access_token: string, app_secret?: ?string, webhook_verify_token?: ?string, is_enabled: bool, is_default: bool}  $data
     * @return array<string, mixed>
     */
    private function attributes(array $data): array
    {
        return Arr::only($data, ['name', 'phone_number_id', 'access_token', 'app_secret', 'webhook_verify_token', 'is_enabled', 'is_default']);
    }
}
