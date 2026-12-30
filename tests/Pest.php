<?php

declare(strict_types=1);

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\Sleep;
use Illuminate\Support\Str;
use Tests\TestCase;

pest()->browser()->timeout(10_000);

pest()->extend(TestCase::class)
    ->use(RefreshDatabase::class)
    ->beforeEach(function (): void {
        Str::createRandomStringsNormally();
        Str::createUuidsNormally();
        Http::preventStrayRequests();
        Process::preventStrayProcesses();
        Sleep::fake();

        $this->freezeTime();
    })
    ->in('Browser', 'Feature', 'Unit');

pest()->browser()->inFirefox();

pest()->extend(TestCase::class)
    ->use(RefreshDatabase::class)
    ->in(
        __DIR__.'/../Modules/Auth/tests',
        __DIR__.'/../Modules/Role/tests',
        __DIR__.'/../Modules/Admin/tests',
        __DIR__.'/../Modules/AuditTrails/tests',
        __DIR__.'/../Modules/LandingPage/tests',
    );

pest()->beforeEach(function (): void {
    Vite::useHotFile(storage_path('framework/pest-browser-hot'));
})->in(
    __DIR__.'/../Modules/Admin/tests/Browser',
    __DIR__.'/../Modules/LandingPage/tests/Browser',
);

pest()->tia()->defaultBranch('master');

expect()->extend('toBeOne', fn () => $this->toBe(1));

function something(): void
{
    // ..
}
