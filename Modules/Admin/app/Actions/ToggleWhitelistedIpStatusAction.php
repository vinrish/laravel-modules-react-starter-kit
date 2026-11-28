<?php

declare(strict_types=1);

namespace Modules\Admin\Actions;

use Modules\Admin\Models\WhitelistedIp;

final readonly class ToggleWhitelistedIpStatusAction
{
    /**
     * Toggle the active status of a whitelisted IP.
     */
    public function handle(WhitelistedIp $whitelistedIp, ?bool $isActive = null): WhitelistedIp
    {
        $newStatus = $isActive ?? ! $whitelistedIp->is_active;

        $whitelistedIp->update([
            'is_active' => $newStatus,
        ]);

        return $whitelistedIp->refresh();
    }
}
