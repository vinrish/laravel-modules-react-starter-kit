<?php

declare(strict_types=1);

namespace Modules\Auth\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

final readonly class TwoFactorPreviewController
{
    public function challenge(): Response
    {
        return Inertia::render('Auth/TwoFactorChallenge');
    }

    public function recovery(): Response
    {
        return Inertia::render('Auth/TwoFactorRecovery');
    }
}
