<?php

declare(strict_types=1);

namespace App\Support;

final class ModuleAutoloader
{
    private static bool $registered = false;

    public static function register(): void
    {
        if (self::$registered) {
            return;
        }

        spl_autoload_register([self::class, 'load'], prepend: true);
        self::$registered = true;
    }

    public static function load(string $class): void
    {
        $namespacePrefix = 'Modules\\';

        if (! str_starts_with($class, $namespacePrefix)) {
            return;
        }

        $classParts = explode('\\', mb_substr($class, mb_strlen($namespacePrefix)), 2);

        if (count($classParts) !== 2 || preg_match('/\A[A-Z][A-Za-z0-9]*\z/', $classParts[0]) !== 1
            || preg_match('/\A[A-Za-z_][A-Za-z0-9_]*(?:\\\\[A-Za-z_][A-Za-z0-9_]*)*\z/', $classParts[1]) !== 1) {
            return;
        }

        $defaultModulesPath = dirname(__DIR__, 2).DIRECTORY_SEPARATOR.'Modules';
        $modulesPath = $defaultModulesPath;

        if (function_exists('app') && app()->bound('config')) {
            $configuredPath = config('modules.paths.modules');

            if (is_string($configuredPath) && $configuredPath !== '') {
                $modulesPath = $configuredPath;
            }
        }

        $modulePath = mb_rtrim($modulesPath, '/\\').DIRECTORY_SEPARATOR.$classParts[0];

        if (is_link($modulePath)) {
            return;
        }

        $appPath = realpath($modulePath.DIRECTORY_SEPARATOR.'app');

        if ($appPath === false) {
            return;
        }

        $classPath = realpath(
            $appPath.DIRECTORY_SEPARATOR.str_replace('\\', DIRECTORY_SEPARATOR, $classParts[1]).'.php',
        );

        if ($classPath === false || ! str_starts_with($classPath, $appPath.DIRECTORY_SEPARATOR) || ! is_file($classPath)) {
            return;
        }

        require_once $classPath;
    }
}
