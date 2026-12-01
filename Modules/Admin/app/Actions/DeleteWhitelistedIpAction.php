<?php

declare(strict_types=1);

namespace Modules\Admin\Actions;

use Modules\Admin\Models\WhitelistedIp;

final readonly class DeleteWhitelistedIpAction
{
    /**
     * Delete the specified whitelisted IP.
     */
    public function handle(WhitelistedIp $whitelistedIp): bool
    {
        return (bool) $whitelistedIp->delete();
    }
}
