<?php

declare(strict_types=1);

namespace Modules\Admin\Actions;

use Modules\Admin\DataTransferObjects\WhitelistedIpData;
use Modules\Admin\Models\WhitelistedIp;
use Modules\Auth\Models\User;

final readonly class StoreWhitelistedIpAction
{
    /**
     * Store a new whitelisted IP address.
     */
    public function handle(WhitelistedIpData $data, ?User $user = null): WhitelistedIp
    {
        /** @var WhitelistedIp $whitelistedIp */
        $whitelistedIp = WhitelistedIp::query()->create([
            'ip_address' => $data->ipAddress,
            'label' => $data->label,
            'description' => $data->description,
            'is_active' => $data->isActive,
            'created_by' => $user?->id,
        ]);

        return $whitelistedIp;
    }
}
