<?php

declare(strict_types=1);

namespace Modules\Communications\Services\Sms;

use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Modules\Communications\Models\SmsGateway;

final class SmsGatewayConfigurationService
{
    /**
     * @param  array{name: string, provider: string, credentials: array<string, string>, is_enabled: bool, is_default: bool}  $data
     */
    public function create(array $data): SmsGateway
    {
        return DB::transaction(function () use ($data): SmsGateway {
            $attributes = $this->attributes($data);

            if ($attributes['is_default']) {
                SmsGateway::query()->lockForUpdate()->get(['id']);
                SmsGateway::query()->update(['is_default' => false]);
            }

            return SmsGateway::query()->create($attributes);
        });
    }

    /**
     * @param  array{name: string, provider: string, credentials?: array<string, string|null>, is_enabled: bool, is_default: bool}  $data
     */
    public function update(SmsGateway $smsGateway, array $data): SmsGateway
    {
        return DB::transaction(function () use ($smsGateway, $data): SmsGateway {
            $attributes = $this->attributes($data);
            $attributes['credentials'] = array_replace(
                $smsGateway->credentials,
                array_filter($data['credentials'] ?? [], filled(...)),
            );

            if ($attributes['is_default']) {
                SmsGateway::query()->lockForUpdate()->get(['id']);
                SmsGateway::query()->where('id', '!=', $smsGateway->getKey())->update(['is_default' => false]);
            }

            $smsGateway->update($attributes);

            return $smsGateway->refresh();
        });
    }

    public function delete(SmsGateway $smsGateway): void
    {
        DB::transaction(function () use ($smsGateway): void {
            $wasDefault = $smsGateway->is_default;
            $smsGateway->delete();

            if ($wasDefault) {
                $replacement = SmsGateway::query()
                    ->where('is_enabled', true)
                    ->oldest('id')
                    ->first();

                $replacement?->update(['is_default' => true]);
            }
        });
    }

    /**
     * @param  array{name: string, provider: string, credentials: array<string, string>, is_enabled: bool, is_default: bool}  $data
     * @return array{name: string, provider: string, credentials: array<string, string>, is_enabled: bool, is_default: bool}
     */
    private function attributes(array $data): array
    {
        return Arr::only($data, ['name', 'provider', 'credentials', 'is_enabled', 'is_default']);
    }
}
