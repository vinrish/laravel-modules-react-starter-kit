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
        'activity-logs.view-all',
        'activity-logs.view',
        'modules.view',
        'modules.install',
        'modules.update',
        'modules.delete',
        'website.view',
        'website.update',
        'website.images.upload',
        'settings.view',
        'settings.update',
        'settings.ips.create',
        'settings.ips.update',
        'settings.ips.delete',
        'settings.ips.toggle',
        'settings.ips.toggle-whitelist',
    ];

    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $tableNames = config('permission.table_names');
        $columnNames = config('permission.column_names');
        $permissionPivot = $columnNames['permission_pivot_key'] ?? 'permission_id';
        $rolePivot = $columnNames['role_pivot_key'] ?? 'role_id';

        DB::table($tableNames['permissions'])->insertOrIgnore(
            array_map(static fn (string $name): array => [
                'name' => $name,
                'guard_name' => 'web',
                'created_at' => now(),
                'updated_at' => now(),
            ], self::PERMISSIONS),
        );

        $permissionIds = DB::table($tableNames['permissions'])
            ->whereIn('name', self::PERMISSIONS)
            ->where('guard_name', 'web')
            ->pluck('id')
            ->map(static fn (mixed $id): int => (int) $id)
            ->all();
        $adminRoleId = DB::table($tableNames['roles'])
            ->where('name', 'admin')
            ->where('guard_name', 'web')
            ->value('id');

        if ($adminRoleId !== null) {
            DB::table($tableNames['role_has_permissions'])->insertOrIgnore(
                array_map(static fn (int $permissionId): array => [
                    $permissionPivot => $permissionId,
                    $rolePivot => (int) $adminRoleId,
                ], $permissionIds),
            );
        }

        resolve(PermissionRegistrar::class)->forgetCachedPermissions();
    }
};
