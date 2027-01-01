<?php

declare(strict_types=1);

namespace Modules\Communications\Services\Email;

use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Modules\Communications\Models\EmailGateway;

final class EmailGatewayConfigurationService
{
    /**
     * @param  array{name: string, host: string, port: int, encryption: string, username: ?string, password?: ?string, from_address: string, from_name: string, is_enabled: bool, is_default: bool}  $data
     */
    public function create(array $data): EmailGateway
    {
        return DB::transaction(function () use ($data): EmailGateway {
            $attributes = $this->attributes($data);

            if ($attributes['is_default']) {
                EmailGateway::query()->lockForUpdate()->get(['id']);
                EmailGateway::query()->update(['is_default' => false]);
            }

            return EmailGateway::query()->create($attributes);
        });
    }

    /**
     * @param  array{name: string, host: string, port: int, encryption: string, username: ?string, password?: ?string, from_address: string, from_name: string, is_enabled: bool, is_default: bool}  $data
     */
    public function update(EmailGateway $emailGateway, array $data): EmailGateway
    {
        return DB::transaction(function () use ($emailGateway, $data): EmailGateway {
            $attributes = $this->attributes($data);
            $attributes['username'] = filled($data['username'] ?? null)
                ? $data['username']
                : $emailGateway->username;
            $attributes['password'] = filled($data['password'] ?? null)
                ? $data['password']
                : $emailGateway->password;

            if ($attributes['is_default']) {
                EmailGateway::query()->lockForUpdate()->get(['id']);
                EmailGateway::query()->where('id', '!=', $emailGateway->getKey())->update(['is_default' => false]);
            }

            $emailGateway->update($attributes);

            return $emailGateway->refresh();
        });
    }

    public function delete(EmailGateway $emailGateway): void
    {
        DB::transaction(function () use ($emailGateway): void {
            $wasDefault = $emailGateway->is_default;
            $emailGateway->delete();

            if ($wasDefault) {
                $replacement = EmailGateway::query()
                    ->where('is_enabled', true)
                    ->oldest('id')
                    ->first();

                $replacement?->update(['is_default' => true]);
            }
        });
    }

    /**
     * @param  array{name: string, host: string, port: int, encryption: string, username: ?string, password?: ?string, from_address: string, from_name: string, is_enabled: bool, is_default: bool}  $data
     * @return array{name: string, host: string, port: int, encryption: string, username: ?string, password?: ?string, from_address: string, from_name: string, is_enabled: bool, is_default: bool}
     */
    private function attributes(array $data): array
    {
        return Arr::only($data, [
            'name',
            'host',
            'port',
            'encryption',
            'username',
            'password',
            'from_address',
            'from_name',
            'is_enabled',
            'is_default',
        ]);
    }
}
