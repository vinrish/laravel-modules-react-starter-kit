<?php

declare(strict_types=1);

use Illuminate\Filesystem\Filesystem;
use Illuminate\Http\UploadedFile;
use Illuminate\Routing\RouteCollection;
use Illuminate\Routing\Router;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Modules\Admin\Services\ModuleManager;
use Modules\Auth\Models\User;
use Modules\Role\Database\Seeders\RolesAndPermissionsSeeder;
use Modules\Role\Enums\RoleName;

beforeEach(function (): void {
    $this->moduleRoot = storage_path('framework/testing/module-installer-'.Str::uuid());
    $this->statusesPath = $this->moduleRoot.DIRECTORY_SEPARATOR.'modules_statuses.json';
    File::makeDirectory($this->moduleRoot, 0755, true, true);
    File::put($this->statusesPath, json_encode([
        'Core' => true,
        'Admin' => true,
        'UserManagement' => true,
    ], JSON_THROW_ON_ERROR));

    config([
        'modules.paths.modules' => $this->moduleRoot,
        'modules.activators.file.statuses-file' => $this->statusesPath,
    ]);

    $this->withoutVite();
    $this->seed(RolesAndPermissionsSeeder::class);
});

afterEach(function (): void {
    File::deleteDirectory($this->moduleRoot);
});

/**
 * @param  array<string, string>  $entries
 */
function createModuleArchive(array $entries, string $filename = 'module.zip'): UploadedFile
{
    $archivePath = storage_path('framework/testing/'.Str::uuid().'.zip');
    File::makeDirectory(dirname($archivePath), 0755, true, true);
    $archive = new ZipArchive;

    throw_if($archive->open($archivePath, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true, RuntimeException::class, 'Unable to create the module test archive.');

    foreach ($entries as $path => $contents) {
        $archive->addFromString($path, $contents);
    }

    $archive->close();
    $contents = file_get_contents($archivePath);
    File::delete($archivePath);

    throw_unless(is_string($contents), RuntimeException::class, 'Unable to read the module test archive.');

    return UploadedFile::fake()->createWithContent($filename, $contents);
}

/**
 * @return array<string, string>
 */
function validModuleArchiveEntries(string $name = 'Catalog'): array
{
    $manifest = json_encode([
        'name' => $name,
        'alias' => mb_strtolower($name),
        'description' => 'A sample module for installer tests.',
        'providers' => [],
        'admin_navigation' => [
            'heading' => $name,
            'items' => [
                ['title' => 'Catalog overview', 'href' => '/admin/catalog', 'icon' => 'Package'],
            ],
        ],
    ], JSON_THROW_ON_ERROR);
    $composer = json_encode([
        'name' => 'example/'.mb_strtolower($name),
        'autoload' => [
            'psr-4' => [
                'Modules\\'.$name.'\\' => 'app/',
            ],
        ],
    ], JSON_THROW_ON_ERROR);
    $namespace = 'Modules\\'.$name.'\\Support';

    return [
        $name.'/module.json' => $manifest,
        $name.'/composer.json' => $composer,
        $name.'/app/Support/ModuleMarker.php' => "<?php\nnamespace {$namespace};\nfinal class ModuleMarker {}\n",
    ];
}

function createModuleInstallerAdmin(): User
{
    $admin = User::factory()->create(['email_verified_at' => now()]);
    $admin->assignRole(RoleName::Admin->value);

    return $admin;
}

test('guests are redirected to login from the module manager', function (): void {
    $this->get(route('admin.modules.index'))->assertRedirect('/login');
});

test('the root redirects to login when the landing page route is unavailable', function (): void {
    $router = $this->app->make(Router::class);
    $routes = new RouteCollection;

    foreach ($router->getRoutes()->getRoutes() as $route) {
        if ($route->uri() !== '/') {
            $routes->add($route);
        }
    }

    $router->setRoutes($routes);

    $this->get('/')->assertRedirect(route('login'));
    $this->get('/missing-page')->assertNotFound();
});

test('non-admin users are forbidden from the module manager', function (): void {
    $teacher = User::factory()->create(['email_verified_at' => now()]);
    $teacher->assignRole(RoleName::Teacher->value);

    $this->actingAs($teacher)->get(route('admin.modules.index'))->assertForbidden();
});

test('non-admin users cannot install module archives', function (): void {
    $teacher = User::factory()->create(['email_verified_at' => now()]);
    $teacher->assignRole(RoleName::Teacher->value);

    $this->actingAs($teacher)
        ->postJson(route('admin.modules.install'), ['module' => createModuleArchive(validModuleArchiveEntries())])
        ->assertForbidden();

    expect(File::isDirectory($this->moduleRoot.DIRECTORY_SEPARATOR.'Catalog'))->toBeFalse();
});

test('admins can install and enable a module archive and see its declared sidebar link', function (): void {
    $admin = createModuleInstallerAdmin();
    $archive = createModuleArchive(validModuleArchiveEntries());

    $this->actingAs($admin)
        ->post(route('admin.modules.install'), ['module' => $archive])
        ->assertRedirect(route('admin.modules.index'))
        ->assertSessionHas('success');

    expect(File::isDirectory($this->moduleRoot.DIRECTORY_SEPARATOR.'Catalog'))->toBeTrue()
        ->and(json_decode(File::get($this->statusesPath), true, 512, JSON_THROW_ON_ERROR)['Catalog'])->toBeTrue()
        ->and(class_exists('Modules\\Catalog\\Support\\ModuleMarker'))->toBeTrue();

    $this->actingAs($admin)
        ->get(route('admin.modules.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->component('Admin/Modules/Index', false)
            ->where('modules.0.name', 'Catalog')
            ->where('modules.0.enabled', true)
            ->where('module_navigation.0.heading', 'Catalog')
            ->where('module_navigation.0.items.0.href', '/admin/catalog')
        );
});

test('admins can install a module when the staging directory cannot be renamed', function (): void {
    $admin = createModuleInstallerAdmin();
    $files = new class extends Filesystem
    {
        public int $moveAttempts = 0;

        public function moveDirectory($from, $to, $overwrite = false): bool
        {
            $this->moveAttempts++;

            return false;
        }
    };

    $this->app->instance(Filesystem::class, $files);

    $this->actingAs($admin)
        ->post(route('admin.modules.install'), ['module' => createModuleArchive(validModuleArchiveEntries('CopyFallback'))])
        ->assertRedirect(route('admin.modules.index'));

    expect($files->moveAttempts)->toBe(1)
        ->and(File::isFile($this->moduleRoot.DIRECTORY_SEPARATOR.'CopyFallback'.DIRECTORY_SEPARATOR.'module.json'))->toBeTrue()
        ->and(File::isFile($this->moduleRoot.DIRECTORY_SEPARATOR.'CopyFallback'.DIRECTORY_SEPARATOR.'app'.DIRECTORY_SEPARATOR.'Support'.DIRECTORY_SEPARATOR.'ModuleMarker.php'))->toBeTrue()
        ->and(json_decode(File::get($this->statusesPath), true, 512, JSON_THROW_ON_ERROR)['CopyFallback'])->toBeTrue();
});

test('partial module copies are removed when fallback copying fails', function (): void {
    $files = new class extends Filesystem
    {
        public function moveDirectory($from, $to, $overwrite = false): bool
        {
            return false;
        }

        public function copyDirectory($directory, $destination, $options = null): bool
        {
            parent::copyDirectory($directory, $destination, $options);

            return false;
        }
    };

    $manager = new ModuleManager($files);

    expect(fn (): string => $manager->install(createModuleArchive(validModuleArchiveEntries('CopyFailure'))))
        ->toThrow(RuntimeException::class, 'Unable to move the validated module into place.')
        ->and(File::isDirectory($this->moduleRoot.DIRECTORY_SEPARATOR.'CopyFailure'))->toBeFalse()
        ->and(File::directories($this->moduleRoot))->toBeEmpty()
        ->and(array_key_exists('CopyFailure', json_decode(File::get($this->statusesPath), true, 512, JSON_THROW_ON_ERROR)))->toBeFalse();
});

test('unsafe external module navigation links are not shared with the sidebar', function (): void {
    $admin = createModuleInstallerAdmin();
    $entries = validModuleArchiveEntries();
    $manifest = json_decode($entries['Catalog/module.json'], true, 512, JSON_THROW_ON_ERROR);
    $manifest['admin_navigation']['items'][0]['href'] = 'https://example.com';
    $entries['Catalog/module.json'] = json_encode($manifest, JSON_THROW_ON_ERROR);

    $this->actingAs($admin)
        ->post(route('admin.modules.install'), ['module' => createModuleArchive($entries)])
        ->assertRedirect(route('admin.modules.index'));

    $this->actingAs($admin)
        ->get(route('admin.modules.index'))
        ->assertInertia(fn (Assert $page): Assert => $page
            ->where('modules.0.navigation', null)
            ->missing('module_navigation.0')
        );
});

test('module archives with traversal paths are rejected without creating module files', function (): void {
    $entries = validModuleArchiveEntries('Widgets');
    $entries['Widgets/../escape.php'] = '<?php echo "not extracted";';
    $archive = createModuleArchive($entries);

    $this->actingAs(createModuleInstallerAdmin())
        ->postJson(route('admin.modules.install'), ['module' => $archive])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('module');

    expect(File::exists($this->moduleRoot.DIRECTORY_SEPARATOR.'Widgets'))->toBeFalse()
        ->and(File::exists(dirname($this->moduleRoot).DIRECTORY_SEPARATOR.'escape.php'))->toBeFalse();
});

test('invalid and oversized module uploads are rejected', function (): void {
    $admin = createModuleInstallerAdmin();
    $invalidArchive = UploadedFile::fake()->createWithContent('broken.zip', 'not a zip file');

    $this->actingAs($admin)
        ->postJson(route('admin.modules.install'), ['module' => $invalidArchive])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('module');

    $oversizedArchive = UploadedFile::fake()->create('oversized.zip', 51201, 'application/zip');

    $this->actingAs($admin)
        ->postJson(route('admin.modules.install'), ['module' => $oversizedArchive])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('module');
});

test('module archives preserve multibyte file contents during extraction', function (): void {
    $admin = createModuleInstallerAdmin();
    $fileContents = str_repeat('é', 4096);
    $entries = validModuleArchiveEntries('TextAssets');
    $entries['TextAssets/resources/assets/content.bin'] = $fileContents;

    $this->actingAs($admin)
        ->post(route('admin.modules.install'), ['module' => createModuleArchive($entries)])
        ->assertRedirect(route('admin.modules.index'));

    expect(File::get($this->moduleRoot.DIRECTORY_SEPARATOR.'TextAssets'.DIRECTORY_SEPARATOR.'resources'.DIRECTORY_SEPARATOR.'assets'.DIRECTORY_SEPARATOR.'content.bin'))
        ->toBe($fileContents);
});

test('installed modules cannot be overwritten by a duplicate archive', function (): void {
    $admin = createModuleInstallerAdmin();
    $archive = createModuleArchive(validModuleArchiveEntries());
    $this->actingAs($admin)->post(route('admin.modules.install'), ['module' => $archive]);

    $this->actingAs($admin)
        ->postJson(route('admin.modules.install'), ['module' => createModuleArchive(validModuleArchiveEntries())])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('module');

    expect(File::exists($this->moduleRoot.DIRECTORY_SEPARATOR.'Catalog'.DIRECTORY_SEPARATOR.'module.json'))->toBeTrue();
});

test('admins can disable and re-enable a module and sidebar links follow its status', function (): void {
    $admin = createModuleInstallerAdmin();
    $this->actingAs($admin)->post(route('admin.modules.install'), [
        'module' => createModuleArchive(validModuleArchiveEntries()),
    ]);

    $this->actingAs($admin)
        ->patch(route('admin.modules.status', ['module' => 'Catalog']), ['enabled' => false])
        ->assertRedirect(route('admin.modules.index'));

    expect(json_decode(File::get($this->statusesPath), true, 512, JSON_THROW_ON_ERROR)['Catalog'])->toBeFalse();

    $this->actingAs($admin)
        ->get(route('admin.modules.index'))
        ->assertInertia(fn (Assert $page): Assert => $page->missing('module_navigation.0'));

    $this->actingAs($admin)
        ->patch(route('admin.modules.status', ['module' => 'Catalog']), ['enabled' => true])
        ->assertRedirect(route('admin.modules.index'));

    expect(json_decode(File::get($this->statusesPath), true, 512, JSON_THROW_ON_ERROR)['Catalog'])->toBeTrue();
});

test('admins can uninstall a module and remove its status and sidebar link', function (): void {
    $admin = createModuleInstallerAdmin();
    $this->actingAs($admin)->post(route('admin.modules.install'), [
        'module' => createModuleArchive(validModuleArchiveEntries()),
    ]);

    $this->actingAs($admin)
        ->delete(route('admin.modules.destroy', ['module' => 'Catalog']))
        ->assertRedirect(route('admin.modules.index'))
        ->assertSessionHas('success');

    $statuses = json_decode(File::get($this->statusesPath), true, 512, JSON_THROW_ON_ERROR);

    expect(File::isDirectory($this->moduleRoot.DIRECTORY_SEPARATOR.'Catalog'))->toBeFalse()
        ->and(array_key_exists('Catalog', $statuses))->toBeFalse()
        ->and($statuses['Admin'])->toBeTrue()
        ->and($statuses['UserManagement'])->toBeTrue();

    $this->actingAs($admin)
        ->get(route('admin.modules.index'))
        ->assertInertia(fn (Assert $page): Assert => $page
            ->missing('modules.0')
            ->missing('module_navigation.0')
        );
});

test('modules remain disabled if their files cannot be removed', function (): void {
    $modulePath = $this->moduleRoot.DIRECTORY_SEPARATOR.'Catalog';
    File::makeDirectory($modulePath, 0755, true, true);
    File::put($modulePath.DIRECTORY_SEPARATOR.'module.json', json_encode([
        'name' => 'Catalog',
        'providers' => [],
    ], JSON_THROW_ON_ERROR));
    File::put($this->statusesPath, json_encode([
        'Admin' => true,
        'UserManagement' => true,
        'Catalog' => true,
    ], JSON_THROW_ON_ERROR));
    $files = new class extends Filesystem
    {
        public function deleteDirectory($directory, $preserve = false): bool
        {
            return false;
        }
    };

    $moduleManager = new ModuleManager($files);

    expect(fn (): string => $moduleManager->uninstall('Catalog'))
        ->toThrow(RuntimeException::class, 'Unable to remove the Catalog module.')
        ->and(File::isDirectory($modulePath))->toBeTrue()
        ->and(json_decode(File::get($this->statusesPath), true, 512, JSON_THROW_ON_ERROR)['Catalog'])->toBeFalse();
});

test('guests are redirected to login when uninstalling a module', function (): void {
    $this->delete(route('admin.modules.destroy', ['module' => 'Catalog']))
        ->assertRedirect('/login');
});

test('non-admin users cannot uninstall modules', function (): void {
    $teacher = User::factory()->create(['email_verified_at' => now()]);
    $teacher->assignRole(RoleName::Teacher->value);

    $this->actingAs($teacher)
        ->delete(route('admin.modules.destroy', ['module' => 'Catalog']))
        ->assertForbidden();
});

test('core modules cannot be uninstalled', function (): void {
    foreach (['Core', 'Admin', 'UserManagement'] as $moduleName) {
        $modulePath = $this->moduleRoot.DIRECTORY_SEPARATOR.$moduleName;
        File::makeDirectory($modulePath, 0755, true, true);
        File::put($modulePath.DIRECTORY_SEPARATOR.'module.json', json_encode([
            'name' => $moduleName,
            'providers' => [],
        ], JSON_THROW_ON_ERROR));

        $this->actingAs(createModuleInstallerAdmin())
            ->delete(route('admin.modules.destroy', ['module' => $moduleName]))
            ->assertForbidden();

        expect(File::isDirectory($modulePath))->toBeTrue()
            ->and(json_decode(File::get($this->statusesPath), true, 512, JSON_THROW_ON_ERROR)[$moduleName])->toBeTrue();
    }
});

test('unknown module uninstall routes return not found', function (): void {
    $this->actingAs(createModuleInstallerAdmin())
        ->delete(route('admin.modules.destroy', ['module' => 'MissingModule']))
        ->assertNotFound();
});

test('the audit trails sidebar link follows its module status', function (): void {
    $modulePath = $this->moduleRoot.DIRECTORY_SEPARATOR.'AuditTrails';
    File::makeDirectory($modulePath, 0755, true, true);
    File::copy(base_path('Modules/AuditTrails/module.json'), $modulePath.DIRECTORY_SEPARATOR.'module.json');

    $statuses = json_decode(File::get($this->statusesPath), true, 512, JSON_THROW_ON_ERROR);
    $statuses['AuditTrails'] = true;
    File::put($this->statusesPath, json_encode($statuses, JSON_THROW_ON_ERROR));
    $admin = createModuleInstallerAdmin();

    $this->actingAs($admin)
        ->get(route('admin.modules.index'))
        ->assertInertia(fn (Assert $page): Assert => $page
            ->where('module_navigation.0.heading', 'Activity')
            ->where('module_navigation.0.items.0.href', '/admin/audit-trails')
        );

    $this->actingAs($admin)
        ->patch(route('admin.modules.status', ['module' => 'AuditTrails']), ['enabled' => false])
        ->assertRedirect(route('admin.modules.index'));

    $this->actingAs($admin)
        ->get(route('admin.modules.index'))
        ->assertInertia(fn (Assert $page): Assert => $page->missing('module_navigation.0'));
});

test('core modules cannot be disabled', function (): void {
    foreach (['Core', 'Admin', 'UserManagement'] as $moduleName) {
        $modulePath = $this->moduleRoot.DIRECTORY_SEPARATOR.$moduleName;
        File::makeDirectory($modulePath, 0755, true, true);
        File::put($modulePath.DIRECTORY_SEPARATOR.'module.json', json_encode([
            'name' => $moduleName,
            'providers' => [],
        ], JSON_THROW_ON_ERROR));

        $this->actingAs(createModuleInstallerAdmin())
            ->patch(route('admin.modules.status', ['module' => $moduleName]), ['enabled' => false])
            ->assertForbidden();

        expect(json_decode(File::get($this->statusesPath), true, 512, JSON_THROW_ON_ERROR)[$moduleName])->toBeTrue();
    }
});

test('unknown module status routes return not found', function (): void {
    $this->actingAs(createModuleInstallerAdmin())
        ->patch(route('admin.modules.status', ['module' => 'MissingModule']), ['enabled' => false])
        ->assertNotFound();
});
