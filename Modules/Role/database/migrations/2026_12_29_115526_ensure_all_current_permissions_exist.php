<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\PermissionRegistrar;

return new class extends Migration
{
    /**
     * @var array<int, string>
     */
    private const array PERMISSIONS = [
        'users.view-all',
        'users.view',
        'users.create',
        'users.edit',
        'users.update',
        'users.delete',
        'users.activate',
        'users.deactivate',
        'manage roles',
        'view reports',
        'manage assessments',
        'submit assessments',
        'view assessments',
        'view child progress',
    ];

    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $permissionTable = config('permission.table_names.permissions');

        DB::table($permissionTable)->insertOrIgnore(
            array_map(static fn (string $name): array => [
                'name' => $name,
                'guard_name' => 'web',
                'created_at' => now(),
                'updated_at' => now(),
            ], self::PERMISSIONS),
        );

        resolve(PermissionRegistrar::class)->forgetCachedPermissions();
    }
};
