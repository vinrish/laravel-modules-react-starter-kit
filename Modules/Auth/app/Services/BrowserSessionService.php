<?php

declare(strict_types=1);

namespace Modules\Auth\Services;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Modules\Auth\Models\User;

final class BrowserSessionService
{
    /**
     * Get the active sessions for the given user.
     *
     * @return array<int, array<string, mixed>>
     */
    public function getSessions(Request $request, User $user): array
    {
        if (! Schema::hasTable('sessions')) {
            return [];
        }

        return DB::table('sessions')
            ->where('user_id', $user->getAuthIdentifier())
            ->orderBy('last_activity', 'desc')
            ->get()
            ->map(function (object $session) use ($request): array {
                /** @var string|null $userAgent */
                $userAgent = $session->user_agent ?? null;
                $agent = $this->parseAgent($userAgent);

                return [
                    'id' => (string) $session->id,
                    'agent' => $agent,
                    'ip_address' => $session->ip_address,
                    'is_current_device' => (string) $session->id === (string) $request->session()->getId(),
                    'last_active' => Date::createFromTimestamp((int) $session->last_activity)->diffForHumans(),
                    'last_active_timestamp' => (int) $session->last_activity,
                ];
            })
            ->values()
            ->all();
    }

    /**
     * Parse the user agent string into structured platform and browser info.
     *
     * @return array{is_desktop: bool, is_mobile: bool, is_tablet: bool, platform: string, browser: string}
     */
    public function parseAgent(?string $userAgent): array
    {
        if (! $userAgent) {
            return [
                'is_desktop' => true,
                'is_mobile' => false,
                'is_tablet' => false,
                'platform' => 'Unknown Device',
                'browser' => 'Unknown Browser',
            ];
        }

        $platform = 'Unknown Platform';
        $browser = 'Unknown Browser';
        $isMobile = false;
        $isTablet = false;

        // Platform detection
        if (preg_match('/windows|win32/i', $userAgent)) {
            $platform = 'Windows';
        } elseif (preg_match('/ipad/i', $userAgent)) {
            $platform = 'iPadOS';
            $isTablet = true;
        } elseif (preg_match('/iphone|ipod/i', $userAgent)) {
            $platform = 'iOS';
            $isMobile = true;
        } elseif (preg_match('/macintosh|mac os x/i', $userAgent)) {
            $platform = 'macOS';
        } elseif (preg_match('/android/i', $userAgent)) {
            $platform = 'Android';
            $isMobile = true;
        } elseif (preg_match('/linux/i', $userAgent)) {
            $platform = 'Linux';
        }

        // Browser detection
        if (preg_match('/edg([ea]|ios)?\/([0-9.]+)/i', $userAgent)) {
            $browser = 'Microsoft Edge';
        } elseif (preg_match('/opr\/|opera\//i', $userAgent)) {
            $browser = 'Opera';
        } elseif (preg_match('/chrome|crios/i', $userAgent) && ! preg_match('/edg/i', $userAgent)) {
            $browser = 'Google Chrome';
        } elseif (preg_match('/firefox|fxios/i', $userAgent)) {
            $browser = 'Mozilla Firefox';
        } elseif (preg_match('/safari/i', $userAgent) && ! preg_match('/chrome|crios|android/i', $userAgent)) {
            $browser = 'Apple Safari';
        }

        return [
            'is_desktop' => ! $isMobile && ! $isTablet,
            'is_mobile' => $isMobile,
            'is_tablet' => $isTablet,
            'platform' => $platform,
            'browser' => $browser,
        ];
    }
}
