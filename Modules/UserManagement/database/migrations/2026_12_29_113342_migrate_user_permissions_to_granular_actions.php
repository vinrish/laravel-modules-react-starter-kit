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
    private const array USER_PERMISSIONS = [
        'users.view-all',
        'users.view',
        'users.create',
        'users.edit',
        'users.update',
        'users.delete',
        'users.activate',
        'users.deactivate',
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
            ], self::USER_PERMISSIONS),
        );

        $userPermissionIds = DB::table($tableNames['permissions'])
            ->whereIn('name', self::USER_PERMISSIONS)
            ->where('guard_name', 'web')
            ->pluck('id')
            ->map(static fn (mixed $id): int => (int) $id)
            ->all();

        $legacyPermissionId = DB::table($tableNames['permissions'])
            ->where('name', 'manage users')
            ->where('guard_name', 'web')
            ->value('id');

        if ($legacyPermissionId !== null) {
            foreach (['role_has_permissions', 'model_has_permissions'] as $tableName) {
                $this->copyAssignments(
                    $tableNames[$tableName],
                    $permissionPivot,
                    [(int) $legacyPermissionId],
                    $userPermissionIds,
                );
            }

            DB::table($tableNames['permissions'])->where('id', $legacyPermissionId)->delete();
        }

        resolve(PermissionRegistrar::class)->forgetCachedPermissions();
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        $tableNames = config('permission.table_names');
        $columnNames = config('permission.column_names');
        $permissionPivot = $columnNames['permission_pivot_key'] ?? 'permission_id';

        DB::table($tableNames['permissions'])->insertOrIgnore([
            [
                'name' => 'manage users',
                'guard_name' => 'web',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);

        $legacyPermissionId = (int) DB::table($tableNames['permissions'])
            ->where('name', 'manage users')
            ->where('guard_name', 'web')
            ->value('id');

        $userPermissionIds = DB::table($tableNames['permissions'])
            ->whereIn('name', self::USER_PERMISSIONS)
            ->where('guard_name', 'web')
            ->pluck('id')
            ->map(static fn (mixed $id): int => (int) $id)
            ->all();

        if ($userPermissionIds !== []) {
            foreach (['role_has_permissions', 'model_has_permissions'] as $tableName) {
                $this->copyAssignments(
                    $tableNames[$tableName],
                    $permissionPivot,
                    $userPermissionIds,
                    [$legacyPermissionId],
                );
            }

            DB::table($tableNames['permissions'])->whereIn('id', $userPermissionIds)->delete();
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
