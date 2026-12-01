<?php

declare(strict_types=1);

namespace Modules\Admin\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Modules\Admin\Models\SystemSetting;
use Modules\Admin\Models\WhitelistedIp;
use Symfony\Component\HttpFoundation\Response;

final class CheckIpWhitelist
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $whitelistEnabled = (bool) SystemSetting::get('ip_whitelist_enabled', false);

        if (! $whitelistEnabled) {
            return $next($request);
        }

        $clientIp = $request->ip() ?? '127.0.0.1';

        if (! WhitelistedIp::isIpAllowed($clientIp)) {
            if ($request->expectsJson()) {
                return response()->json([
                    'message' => 'Access denied: Your IP address ('.$clientIp.') is not authorized.',
                ], 403);
            }

            abort(403, 'Access denied: Your IP address ('.$clientIp.') is not authorized.');
        }

        return $next($request);
    }
}
