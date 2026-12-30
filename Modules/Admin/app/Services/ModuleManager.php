<?php

declare(strict_types=1);

namespace Modules\Admin\Services;

use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Filesystem\Filesystem;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use JsonException;
use Modules\Admin\Models\SystemSetting;
use RuntimeException;
use Throwable;
use ZipArchive;

final readonly class ModuleManager
{
    private const int MAX_ARCHIVE_ENTRIES = 2000;

    private const int MAX_ARCHIVE_ENTRY_BYTES = 52428800;

    private const int MAX_ARCHIVE_BYTES = 209715200;

    private const int MAX_MANIFEST_BYTES = 1048576;

    private const array PROTECTED_MODULES = ['Admin', 'Auth', 'Role'];

    private const array ADMIN_NAVIGATION_ICONS = [
        'BookOpen',
        'Boxes',
        'ClipboardList',
        'FileText',
        'Globe',
        'LayoutDashboard',
        'Package',
        'Puzzle',
        'Settings',
        'ShieldCheck',
        'Users',
    ];

    public function __construct(private Filesystem $files) {}

    /**
     * @return list<array{
     *     name: string,
     *     description: string,
     *     enabled: bool,
     *     protected: bool,
     *     navigation: array{heading: string, items: list<array{title: string, href: string, icon: string}>}|null
     * }>
     */
    public function installedModules(): array
    {
        $statuses = $this->readStatuses();
        $modules = [];

        foreach ($this->files->directories($this->modulesPath()) as $directory) {
            if (is_link($directory)) {
                continue;
            }

            $name = basename($directory);

            if (! $this->isValidModuleName($name)) {
                continue;
            }

            $manifestPath = $directory.DIRECTORY_SEPARATOR.'module.json';

            if (! $this->files->isFile($manifestPath)) {
                continue;
            }

            try {
                $manifest = json_decode($this->files->get($manifestPath), true, 512, JSON_THROW_ON_ERROR);
            } catch (JsonException) {
                continue;
            }

            if (! is_array($manifest) || ($manifest['name'] ?? null) !== $name) {
                continue;
            }

            $modules[] = [
                'name' => $name,
                'description' => is_string($manifest['description'] ?? null)
                    ? mb_substr($manifest['description'], 0, 500)
                    : '',
                'enabled' => $this->statusFor($statuses, $name),
                'protected' => in_array($name, self::PROTECTED_MODULES, true),
                'navigation' => $this->validatedAdminNavigation($manifest['admin_navigation'] ?? null),
            ];
        }

        usort($modules, static fn (array $first, array $second): int => strnatcasecmp($first['name'], $second['name']));

        return $modules;
    }

    /**
     * @return list<array{module: string, heading: string, items: list<array{title: string, href: string, icon: string}>}>
     */
    public function adminNavigation(): array
    {
        $navigation = [];

        foreach ($this->orderedSidebarModules() as $module) {
            if ($module['enabled'] && $module['navigation'] !== null) {
                $navigation[] = [
                    'module' => $module['name'],
                    ...$module['navigation'],
                ];
            }
        }

        return $navigation;
    }

    /**
     * @return list<array{
     *     id: string,
     *     module: string,
     *     heading: string|null,
     *     enabled: bool,
     *     items: list<array{id: string, title: string, href: string, icon: string, permission?: string}>
     * }>
     */
    public function adminSidebarNavigation(): array
    {
        $navigation = [];

        foreach ($this->orderedSidebarModules() as $module) {
            if ($module['name'] === 'Admin') {
                $navigation[] = [
                    'id' => 'admin:accounts',
                    'module' => 'Admin',
                    'heading' => 'Accounts',
                    'enabled' => $module['enabled'],
                    'items' => [
                        [
                            'id' => 'admin-users',
                            'title' => 'Users',
                            'href' => '/admin/users',
                            'icon' => 'Users',
                            'permission' => 'users.view-all',
                        ],
                        [
                            'id' => 'admin-profile',
                            'title' => 'My Profile',
                            'href' => '/profile',
                            'icon' => 'User',
                        ],
                    ],
                ];
                $navigation[] = [
                    'id' => 'admin:settings',
                    'module' => 'Admin',
                    'heading' => 'Settings',
                    'enabled' => $module['enabled'],
                    'items' => [[
                        'id' => 'admin-settings',
                        'title' => 'System Settings',
                        'href' => '/settings',
                        'icon' => 'Settings',
                    ]],
                ];
                $navigation[] = [
                    'id' => 'admin:modules',
                    'module' => 'Admin',
                    'heading' => 'Modules',
                    'enabled' => $module['enabled'],
                    'items' => [[
                        'id' => 'admin-module-manager',
                        'title' => 'Module manager',
                        'href' => '/admin/modules',
                        'icon' => 'Boxes',
                    ]],
                ];

                continue;
            }

            if ($module['name'] === 'Role') {
                $navigation[] = [
                    'id' => 'role:roles',
                    'module' => 'Role',
                    'heading' => 'Roles',
                    'enabled' => $module['enabled'],
                    'items' => [
                        [
                            'id' => 'role-roles',
                            'title' => 'Roles',
                            'href' => '/roles',
                            'icon' => 'ShieldCheck',
                            'permission' => 'roles.view-all',
                        ],
                        [
                            'id' => 'role-permissions',
                            'title' => 'Permissions',
                            'href' => '/permissions',
                            'icon' => 'KeyRound',
                            'permission' => 'roles.view-all',
                        ],
                        [
                            'id' => 'role-create',
                            'title' => 'Create Role',
                            'href' => '/roles/create',
                            'icon' => 'ShieldCheck',
                            'permission' => 'roles.create',
                        ],
                    ],
                ];

                continue;
            }

            if ($module['navigation'] !== null) {
                $navigation[] = [
                    'id' => 'module:'.$module['name'],
                    'module' => $module['name'],
                    'heading' => $module['navigation']['heading'],
                    'enabled' => $module['enabled'],
                    'items' => array_map(
                        static fn (array $item): array => [
                            'id' => 'module:'.$module['name'].':'.$item['href'],
                            ...$item,
                        ],
                        $module['navigation']['items'],
                    ),
                ];
            }
        }

        array_unshift($navigation, [
            'id' => 'dashboard',
            'module' => 'Admin',
            'heading' => null,
            'enabled' => true,
            'items' => [[
                'id' => 'admin-dashboard',
                'title' => 'Admin Dashboard',
                'href' => '/admin/dashboard',
                'icon' => 'LayoutDashboard',
            ]],
        ]);

        $configuredSectionOrder = SystemSetting::get('sidebar_section_order', []);
        $sectionPositions = is_array($configuredSectionOrder)
            ? array_flip(array_values(array_filter($configuredSectionOrder, 'is_string')))
            : [];
        $configuredItemOrder = SystemSetting::get('sidebar_item_order', []);
        $itemPositions = is_array($configuredItemOrder)
            ? array_flip(array_values(array_filter($configuredItemOrder, 'is_string')))
            : [];

        foreach ($navigation as $sectionIndex => &$section) {
            usort($section['items'], static fn (array $first, array $second): int => (
                $itemPositions[$first['id']] ?? PHP_INT_MAX
            ) <=> (
                $itemPositions[$second['id']] ?? PHP_INT_MAX
            ));
            $section['_default_position'] = $sectionIndex;
        }
        unset($section);

        usort($navigation, static fn (array $first, array $second): int => (
            $sectionPositions[$first['id']] ?? PHP_INT_MAX
        ) <=> (
            $sectionPositions[$second['id']] ?? PHP_INT_MAX
        ) ?: $first['_default_position'] <=> $second['_default_position']);

        return array_map(static function (array $section): array {
            unset($section['_default_position']);

            return $section;
        }, $navigation);
    }

    /**
     * @return list<array{name: string, heading: string, enabled: bool}>
     */
    public function adminNavigationModules(): array
    {
        return array_map(static fn (array $module): array => [
            'name' => $module['name'],
            'heading' => $module['heading'],
            'enabled' => $module['enabled'],
        ], $this->orderedSidebarModules());
    }

    public function install(UploadedFile $archive): string
    {
        $archivePath = $archive->getRealPath();
        $zip = new ZipArchive;

        if (! is_string($archivePath) || $zip->open($archivePath, ZipArchive::RDONLY) !== true) {
            $this->reject('Choose a valid ZIP archive containing one module folder.');
        }

        $stagingPath = null;
        $targetPath = null;

        try {
            $archiveData = $this->inspectArchive($zip);
            $moduleName = $archiveData['name'];

            foreach ($this->installedModules() as $installedModule) {
                if (strcasecmp($installedModule['name'], $moduleName) === 0) {
                    $this->reject("The {$moduleName} module is already installed.");
                }
            }

            $modulesPath = $this->modulesPath();
            $this->files->makeDirectory($modulesPath, 0755, true, true);
            $stagingPath = $modulesPath.DIRECTORY_SEPARATOR.'.module-install-'.Str::uuid();

            throw_unless($this->files->makeDirectory($stagingPath, 0700, true, true), RuntimeException::class, 'Unable to prepare a temporary module directory.');

            $this->extractArchive($zip, $archiveData['entries'], $stagingPath);
            $this->validateManifest($stagingPath, $moduleName);

            $targetPath = $modulesPath.DIRECTORY_SEPARATOR.$moduleName;

            if (file_exists($targetPath) || is_link($targetPath)) {
                $this->reject("A module folder named {$moduleName} already exists.");
            }

            if (! $this->files->moveDirectory($stagingPath, $targetPath)) {
                throw_unless($this->files->makeDirectory($targetPath, 0700, false, true), RuntimeException::class, 'Unable to move the validated module into place.');

                try {
                    throw_unless($this->files->copyDirectory($stagingPath, $targetPath), RuntimeException::class, 'Unable to copy the validated module into place.');
                } catch (Throwable $exception) {
                    $this->files->deleteDirectory($targetPath);

                    throw new RuntimeException('Unable to move the validated module into place.', previous: $exception);
                }
            } else {
                $stagingPath = null;
            }

            try {
                $statuses = $this->readStatuses();

                foreach (array_keys($statuses) as $statusName) {
                    if (strcasecmp((string) $statusName, $moduleName) === 0) {
                        unset($statuses[$statusName]);
                    }
                }

                $statuses[$moduleName] = true;
                $this->writeStatuses($statuses);
            } catch (Throwable $exception) {
                $this->files->deleteDirectory($targetPath);

                throw $exception;
            }

            return $moduleName;
        } finally {
            if ($stagingPath !== null && $this->files->isDirectory($stagingPath)) {
                $this->files->deleteDirectory($stagingPath);
            }

            $zip->close();
        }
    }

    public function setEnabled(string $name, bool $enabled): void
    {
        $module = array_find($this->installedModules(), fn ($installedModule): bool => strcasecmp($installedModule['name'], $name) === 0);
        abort_if($module === null, 404);

        throw_if($module['protected'] && ! $enabled, AuthorizationException::class, 'Core modules cannot be disabled.');

        $statuses = $this->readStatuses();

        foreach (array_keys($statuses) as $statusName) {
            if (strcasecmp((string) $statusName, $module['name']) === 0) {
                unset($statuses[$statusName]);
            }
        }

        $statuses[$module['name']] = $enabled;
        $this->writeStatuses($statuses);
    }

    public function uninstall(string $name): string
    {
        $module = array_find($this->installedModules(), fn ($installedModule): bool => strcasecmp($installedModule['name'], $name) === 0);
        abort_if($module === null, 404);

        throw_if($module['protected'], AuthorizationException::class, 'Core modules cannot be uninstalled.');

        $modulesPath = $this->modulesPath();
        $modulePath = $modulesPath.DIRECTORY_SEPARATOR.$module['name'];
        $realModulesPath = realpath($modulesPath);
        $realModulePath = realpath($modulePath);

        abort_if(is_link($modulePath) || $realModulesPath === false || $realModulePath === false
            || ! str_starts_with($realModulePath, $realModulesPath.DIRECTORY_SEPARATOR), 404);

        $statuses = $this->readStatuses();

        foreach (array_keys($statuses) as $statusName) {
            if (strcasecmp((string) $statusName, $module['name']) === 0) {
                unset($statuses[$statusName]);
            }
        }

        $statuses[$module['name']] = false;
        $this->writeStatuses($statuses);

        if (! $this->files->deleteDirectory($modulePath) || $this->files->exists($modulePath) || is_link($modulePath)) {
            throw new RuntimeException("Unable to remove the {$module['name']} module.");
        }

        $statuses = $this->readStatuses();

        foreach (array_keys($statuses) as $statusName) {
            if (strcasecmp((string) $statusName, $module['name']) === 0) {
                unset($statuses[$statusName]);
            }
        }

        $this->writeStatuses($statuses);

        return $module['name'];
    }

    /**
     * @return list<array{name: string, heading: string, enabled: bool, navigation: array{heading: string, items: list<array{title: string, href: string, icon: string}>}|null}>
     */
    private function orderedSidebarModules(): array
    {
        $modules = [];

        foreach ($this->installedModules() as $module) {
            $heading = match ($module['name']) {
                'Admin' => 'Administration',
                'Role' => 'Roles & Permissions',
                default => $module['navigation']['heading'] ?? null,
            };

            if ($heading === null) {
                continue;
            }

            $modules[] = [
                'name' => $module['name'],
                'heading' => $heading,
                'enabled' => $module['enabled'],
                'navigation' => $module['navigation'],
            ];
        }

        $configuredOrder = SystemSetting::get('module_sidebar_order', []);
        $modulePositions = is_array($configuredOrder)
            ? array_flip(array_values(array_filter($configuredOrder, 'is_string')))
            : [];

        usort($modules, static function (array $first, array $second) use ($modulePositions): int {
            $firstPosition = $modulePositions[$first['name']] ?? PHP_INT_MAX;
            $secondPosition = $modulePositions[$second['name']] ?? PHP_INT_MAX;

            return $firstPosition <=> $secondPosition
                ?: strnatcasecmp($first['name'], $second['name']);
        });

        return $modules;
    }

    /**
     * @return array{name: string, entries: list<array{name: string, path: string, directory: bool, size: int}>}
     */
    private function inspectArchive(ZipArchive $zip): array
    {
        if ($zip->numFiles < 1 || $zip->numFiles > self::MAX_ARCHIVE_ENTRIES) {
            $this->reject('The ZIP archive must contain between 1 and 2,000 entries.');
        }

        $moduleName = null;
        $entries = [];
        $seenPaths = [];
        $totalBytes = 0;
        $hasManifest = false;

        for ($index = 0; $index < $zip->numFiles; $index++) {
            $entryName = $zip->getNameIndex($index);
            $stat = $zip->statIndex($index);

            if (! is_string($entryName) || $entryName === '' || ! is_array($stat)
                || str_contains($entryName, "\0") || str_contains($entryName, '\\')
                || str_starts_with($entryName, '/') || preg_match('/\A[A-Za-z]:/', $entryName) === 1) {
                $this->reject('The ZIP archive contains an unsafe file path.');
            }

            $operatingSystem = 0;
            $attributes = 0;
            $zip->getExternalAttributesIndex($index, $operatingSystem, $attributes);
            $fileType = ($attributes >> 16) & 0170000;

            if ($fileType === 0120000 || in_array($fileType, [0020000, 0060000, 0010000], true)) {
                $this->reject('The ZIP archive cannot contain symbolic links or special files.');
            }

            $isDirectory = str_ends_with($entryName, '/') || $fileType === 0040000;
            $normalizedName = $isDirectory ? mb_rtrim($entryName, '/') : $entryName;
            $segments = explode('/', $normalizedName);

            foreach ($segments as $segment) {
                if (in_array($segment, ['', '.', '..'], true)
                    || preg_match('/[<>:"|?*\x00-\x1F]/u', $segment) === 1
                    || preg_match('/[. ]\z/u', $segment) === 1
                    || preg_match('/\A(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\..*)?\z/i', $segment) === 1) {
                    $this->reject('The ZIP archive contains an unsafe file path.');
                }
            }

            if (count($segments) < 2 && ! $isDirectory) {
                $this->reject('The ZIP archive must contain one top-level module folder.');
            }

            $entryRoot = $segments[0];

            if ($moduleName === null) {
                $moduleName = $entryRoot;
            } elseif ($moduleName !== $entryRoot) {
                $this->reject('All files in the ZIP archive must be inside one module folder.');
            }

            $path = implode('/', array_slice($segments, 1));

            if ($path === '') {
                continue;
            }

            $pathKey = mb_strtolower($normalizedName, 'UTF-8');

            if (isset($seenPaths[$pathKey])) {
                $this->reject('The ZIP archive contains duplicate file paths.');
            }

            $seenPaths[$pathKey] = true;
            $size = $isDirectory ? 0 : (int) $stat['size'];

            if ($size < 0 || $size > self::MAX_ARCHIVE_ENTRY_BYTES) {
                $this->reject('A file in the ZIP archive exceeds the 50 MB limit.');
            }

            $totalBytes += $size;

            if ($totalBytes > self::MAX_ARCHIVE_BYTES) {
                $this->reject('The uncompressed module exceeds the 200 MB limit.');
            }

            if ($path === 'module.json' && ! $isDirectory) {
                if ($size > self::MAX_MANIFEST_BYTES) {
                    $this->reject('The module.json file cannot exceed 1 MB.');
                }

                $hasManifest = true;
            }

            $entries[] = [
                'name' => $entryName,
                'path' => $path,
                'directory' => $isDirectory,
                'size' => $size,
            ];
        }

        if (! $this->isValidModuleName($moduleName) || ! $hasManifest) {
            $this->reject('The ZIP archive must include a valid module.json in its module folder.');
        }

        return ['name' => $moduleName, 'entries' => $entries];
    }

    /**
     * @param  list<array{name: string, path: string, directory: bool, size: int}>  $entries
     */
    private function extractArchive(ZipArchive $zip, array $entries, string $stagingPath): void
    {
        foreach ($entries as $entry) {
            $destination = $stagingPath.DIRECTORY_SEPARATOR.str_replace('/', DIRECTORY_SEPARATOR, $entry['path']);

            if ($entry['directory']) {
                $this->files->makeDirectory($destination, 0755, true, true);

                continue;
            }

            $this->files->makeDirectory(dirname($destination), 0755, true, true);
            $input = $zip->getStream($entry['name']);
            $output = fopen($destination, 'xb');

            if (! is_resource($input) || ! is_resource($output)) {
                if (is_resource($input)) {
                    fclose($input);
                }

                if (is_resource($output)) {
                    fclose($output);
                }

                $this->reject('The ZIP archive could not be extracted safely.');
            }

            $writtenBytes = 0;

            try {
                while (! feof($input)) {
                    $chunk = fread($input, 8192);

                    if ($chunk === false) {
                        $this->reject('The ZIP archive could not be read completely.');
                    }

                    if ($chunk === '') {
                        continue;
                    }

                    $chunkLength = mb_strlen($chunk, '8bit');
                    $writtenBytes += $chunkLength;

                    if ($writtenBytes > $entry['size'] || $writtenBytes > self::MAX_ARCHIVE_ENTRY_BYTES) {
                        $this->reject('A file in the ZIP archive exceeds its declared size.');
                    }

                    $offset = 0;

                    while ($offset < $chunkLength) {
                        $bytes = fwrite($output, mb_substr($chunk, $offset, null, '8bit'));

                        if ($bytes === false || $bytes === 0) {
                            $this->reject('The ZIP archive could not be written completely.');
                        }

                        $offset += $bytes;
                    }
                }
            } finally {
                fclose($input);
                fclose($output);
            }

            if ($writtenBytes !== $entry['size']) {
                $this->reject('A file in the ZIP archive is incomplete.');
            }
        }
    }

    private function validateManifest(string $stagingPath, string $moduleName): void
    {
        $manifestPath = $stagingPath.DIRECTORY_SEPARATOR.'module.json';

        try {
            $manifest = json_decode($this->files->get($manifestPath), true, 512, JSON_THROW_ON_ERROR);
        } catch (JsonException) {
            $this->reject('The module.json file must contain valid JSON.');
        }

        if (! is_array($manifest) || ($manifest['name'] ?? null) !== $moduleName) {
            $this->reject('The module.json name must match its ZIP folder name.');
        }

        $providers = $manifest['providers'] ?? [];

        if (! is_array($providers) || ! array_is_list($providers) || count($providers) > 50) {
            $this->reject('The module.json providers field is invalid.');
        }

        $providerPrefix = 'Modules\\'.$moduleName.'\\';

        foreach ($providers as $provider) {
            if (! is_string($provider) || ! str_starts_with($provider, $providerPrefix)) {
                $this->reject('Module service providers must belong to the module namespace.');
            }

            $relativeProvider = mb_substr($provider, mb_strlen($providerPrefix));

            if (preg_match('/\A[A-Za-z_][A-Za-z0-9_]*(?:\\\\[A-Za-z_][A-Za-z0-9_]*)*\z/', $relativeProvider) !== 1) {
                $this->reject('The module.json providers field contains an invalid class name.');
            }

            $providerPath = $stagingPath.DIRECTORY_SEPARATOR.'app'.DIRECTORY_SEPARATOR
                .str_replace('\\', DIRECTORY_SEPARATOR, $relativeProvider).'.php';

            if (! is_file($providerPath)) {
                $this->reject('Every declared module service provider must exist under app/.');
            }
        }
    }

    /**
     * @return array{heading: string, items: list<array{title: string, href: string, icon: string}>}|null
     */
    private function validatedAdminNavigation(mixed $value): ?array
    {
        if (! is_array($value) || ! is_string($value['heading'] ?? null)
            || mb_trim($value['heading']) === '' || mb_strlen($value['heading']) > 50
            || ! is_array($value['items'] ?? null)) {
            return null;
        }

        $items = [];

        foreach (array_slice($value['items'], 0, 20) as $item) {
            if (! is_array($item) || ! is_string($item['title'] ?? null)
                || mb_trim($item['title']) === '' || mb_strlen($item['title']) > 60
                || ! is_string($item['href'] ?? null)
                || preg_match('/\A\/admin(?:\/[A-Za-z0-9_-]+)*\z/', $item['href']) !== 1) {
                continue;
            }

            $icon = is_string($item['icon'] ?? null) && in_array($item['icon'], self::ADMIN_NAVIGATION_ICONS, true)
                ? $item['icon']
                : 'Package';

            $items[] = [
                'title' => $item['title'],
                'href' => $item['href'],
                'icon' => $icon,
            ];
        }

        return $items === [] ? null : [
            'heading' => $value['heading'],
            'items' => $items,
        ];
    }

    /**
     * @return array<string, bool>
     */
    private function readStatuses(): array
    {
        $path = $this->statusesPath();

        if (! $this->files->exists($path)) {
            return [];
        }

        try {
            $statuses = json_decode($this->files->get($path), true, 512, JSON_THROW_ON_ERROR);
        } catch (JsonException $jsonException) {
            throw new RuntimeException('The module status file contains invalid JSON.', previous: $jsonException);
        }

        throw_unless(is_array($statuses), RuntimeException::class, 'The module status file must contain a JSON object.');

        foreach ($statuses as $name => $enabled) {
            throw_if(! is_string($name) || ! is_bool($enabled), RuntimeException::class, 'The module status file contains an invalid entry.');
        }

        return $statuses;
    }

    /**
     * @param  array<string, bool>  $statuses
     */
    private function writeStatuses(array $statuses): void
    {
        $path = $this->statusesPath();
        $this->files->makeDirectory(dirname($path), 0755, true, true);

        try {
            $contents = json_encode($statuses, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR).PHP_EOL;
        } catch (JsonException $jsonException) {
            throw new RuntimeException('The module status file could not be encoded.', previous: $jsonException);
        }

        throw_if(file_put_contents($path, $contents, LOCK_EX) === false, RuntimeException::class, 'The module status file could not be saved.');
    }

    /**
     * @param  array<string, bool>  $statuses
     */
    private function statusFor(array $statuses, string $name): bool
    {
        foreach ($statuses as $statusName => $enabled) {
            if (strcasecmp($statusName, $name) === 0) {
                return $enabled;
            }
        }

        return false;
    }

    private function modulesPath(): string
    {
        return mb_rtrim((string) config('modules.paths.modules', base_path('Modules')), '/\\');
    }

    private function statusesPath(): string
    {
        return (string) config('modules.activators.file.statuses-file', base_path('modules_statuses.json'));
    }

    private function isValidModuleName(string $name): bool
    {
        return preg_match('/\A[A-Z][A-Za-z0-9]*\z/', $name) === 1;
    }

    private function reject(string $message): never
    {
        throw ValidationException::withMessages(['module' => $message]);
    }
}
