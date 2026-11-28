<?php

declare(strict_types=1);

namespace Modules\Admin\Actions;

use Modules\Admin\DataTransferObjects\WhitelistedIpData;
use Modules\Admin\Models\WhitelistedIp;

final readonly class UpdateWhitelistedIpAction
{
    /**
     * Update an existing whitelisted IP address record.
     */
    public function handle(WhitelistedIp $whitelistedIp, WhitelistedIpData $data): WhitelistedIp
    {
        $whitelistedIp->update([
            'ip_address' => $data->ipAddress,
            'label' => $data->label,
            'description' => $data->description,
            'is_active' => $data->isActive,
        ]);

        return $whitelistedIp->refresh();
    }
}
