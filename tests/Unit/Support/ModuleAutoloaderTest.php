<?php

declare(strict_types=1);

namespace App\Support {
    function is_link(string $filename): bool
    {
        return ($GLOBALS['moduleAutoloaderTestIsLinkPath'] ?? null) === $filename || \is_link($filename);
    }
}

namespace {
    use App\Support\ModuleAutoloader;
    use Illuminate\Support\Facades\File;
    use Illuminate\Support\Str;

    it('ignores malformed module names', function (): void {
        $modulesPath = storage_path('framework/testing/module-autoloader-'.Str::uuid());
        $classPath = $modulesPath.DIRECTORY_SEPARATOR.'invalid-module'.DIRECTORY_SEPARATOR.'app'.DIRECTORY_SEPARATOR.'Support'.DIRECTORY_SEPARATOR.'Probe.php';

        File::makeDirectory(dirname($classPath), 0755, true, true);
        File::put($classPath, "<?php\n\ndefine('MODULE_AUTOLOADER_INVALID_MODULE_PATH_LOADED', true);\n");

        config(['modules.paths.modules' => $modulesPath]);

        try {
            ModuleAutoloader::load('Modules\\invalid-module\\Support\\Probe');

            expect(defined('MODULE_AUTOLOADER_INVALID_MODULE_PATH_LOADED'))->toBeFalse();
        } finally {
            File::deleteDirectory($modulesPath);
        }
    });

    it('does not load classes from symbolic module paths', function (): void {
        $modulesPath = storage_path('framework/testing/module-autoloader-link-'.Str::uuid());
        $linkedModulePath = $modulesPath.DIRECTORY_SEPARATOR.'LinkedModule';
        $classPath = $linkedModulePath.DIRECTORY_SEPARATOR.'app'.DIRECTORY_SEPARATOR.'Support'.DIRECTORY_SEPARATOR.'Probe.php';
        $className = 'Modules\\LinkedModule\\Support\\Probe';

        File::makeDirectory(dirname($classPath), 0755, true, true);
        File::put($classPath, "<?php\n\nnamespace Modules\\LinkedModule\\Support;\n\nfinal class Probe {}\n");

        config(['modules.paths.modules' => $modulesPath]);
        $GLOBALS['moduleAutoloaderTestIsLinkPath'] = $linkedModulePath;

        try {
            ModuleAutoloader::load($className);

            expect(class_exists($className, false))->toBeFalse();
        } finally {
            unset($GLOBALS['moduleAutoloaderTestIsLinkPath']);
            File::deleteDirectory($modulesPath);
        }
    });
}
