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
    private const array ROLE_PERMISSIONS = [
        'roles.view-all',
        'roles.view',
        'roles.create',
        'roles.edit',
        'roles.delete',
    ];

    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $tableNames = config('permission.table_names');
        $columnNames = config('permission.column_names');
        $permissionPivot = $columnNames['permission_pivot_key'] ?? 'permission_id';

        DB::table($tableNames['permissions'])->insertOrIgnore(
            array_map(static fn (string $name): array => [
                'name' => $name,
                'guard_name' => 'web',
                'created_at' => now(),
                'updated_at' => now(),
            ], self::ROLE_PERMISSIONS),
        );

        $rolePermissionIds = DB::table($tableNames['permissions'])
            ->whereIn('name', self::ROLE_PERMISSIONS)
            ->where('guard_name', 'web')
            ->pluck('id')
            ->map(static fn (mixed $id): int => (int) $id)
            ->all();

        $legacyPermissionId = DB::table($tableNames['permissions'])
            ->where('name', 'manage roles')
            ->where('guard_name', 'web')
            ->value('id');

        if ($legacyPermissionId !== null) {
            foreach (['role_has_permissions', 'model_has_permissions'] as $tableName) {
                $this->copyAssignments(
                    $tableNames[$tableName],
                    $permissionPivot,
                    [(int) $legacyPermissionId],
                    $rolePermissionIds,
                );
            }

            DB::table($tableNames['permissions'])->where('id', $legacyPermissionId)->delete();
        }

        resolve(PermissionRegistrar::class)->forgetCachedPermissions();
    }

    /**
     * Copy permission assignments while replacing their permission ID.
     *
     * @param  array<int, int>  $sourcePermissionIds
     * @param  array<int, int>  $targetPermissionIds
     */
    private function copyAssignments(
        string $tableName,
        string $permissionPivot,
        array $sourcePermissionIds,
        array $targetPermissionIds,
    ): void {
        if ($sourcePermissionIds === [] || $targetPermissionIds === []) {
            return;
        }

        $assignments = DB::table($tableName)
            ->whereIn($permissionPivot, $sourcePermissionIds)
            ->get();

        foreach ($assignments as $assignment) {
            $values = (array) $assignment;

            foreach ($targetPermissionIds as $targetPermissionId) {
                $values[$permissionPivot] = $targetPermissionId;
                DB::table($tableName)->insertOrIgnore($values);
            }
        }
    }
};
