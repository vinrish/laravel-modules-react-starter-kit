import React from 'react';
import type { Permission } from '../types';

interface PermissionCheckboxGroupProps {
    permissions: Permission[];
    selectedPermissions: string[];
    onChange: (permissions: string[]) => void;
    error?: string;
}

export default function PermissionCheckboxGroup({
    permissions,
    selectedPermissions,
    onChange,
    error,
}: PermissionCheckboxGroupProps) {
    const groupedPermissions = permissions.reduce<Record<string, Permission[]>>(
        (groups, permission) => {
            const groupName = permission.name.includes('.')
                ? permission.name.split('.')[0]
                : 'other';
            groups[groupName] ??= [];
            groups[groupName].push(permission);

            return groups;
        },
        {},
    );

    const handleToggle = (name: string) => {
        if (selectedPermissions.includes(name)) {
            onChange(selectedPermissions.filter((p) => p !== name));
        } else {
            onChange([...selectedPermissions, name]);
        }
    };

    const handleSelectAll = () => {
        onChange(permissions.map((p) => p.name));
    };

    const handleDeselectAll = () => {
        onChange([]);
    };

    const handleGroupToggle = (groupPermissions: Permission[]) => {
        const groupPermissionNames = groupPermissions.map(
            (permission) => permission.name,
        );
        const areAllGroupPermissionsSelected = groupPermissionNames.every(
            (name) => selectedPermissions.includes(name),
        );

        if (areAllGroupPermissionsSelected) {
            onChange(
                selectedPermissions.filter(
                    (name) => !groupPermissionNames.includes(name),
                ),
            );
        } else {
            onChange([
                ...selectedPermissions,
                ...groupPermissionNames.filter(
                    (name) => !selectedPermissions.includes(name),
                ),
            ]);
        }
    };

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-gray-200 pb-2 dark:border-gray-700">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Permissions ({selectedPermissions.length}/
                    {permissions.length} selected)
                </span>
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={handleSelectAll}
                        className="text-xs text-[#f9322c] hover:underline focus:outline-none"
                    >
                        Select all
                    </button>
                    <span className="text-gray-400">|</span>
                    <button
                        type="button"
                        onClick={handleDeselectAll}
                        className="text-xs text-gray-500 hover:text-gray-700 focus:outline-none dark:text-gray-400 dark:hover:text-gray-200"
                    >
                        Deselect all
                    </button>
                </div>
            </div>

            <div className="space-y-4">
                {Object.entries(groupedPermissions).map(
                    ([groupName, groupPermissions]) => (
                        <section key={groupName} className="space-y-1.5">
                            <div className="flex items-center justify-between gap-3">
                                <h3 className="text-xs font-semibold tracking-wide text-gray-600 uppercase dark:text-gray-300">
                                    {groupName === 'users'
                                        ? 'User permissions'
                                        : groupName === 'other'
                                          ? 'Other permissions'
                                          : `${groupName} permissions`}
                                </h3>
                                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-gray-600 select-none dark:text-gray-300">
                                    <input
                                        type="checkbox"
                                        aria-label={`Select all ${groupName} permissions`}
                                        checked={groupPermissions.every(
                                            (permission) =>
                                                selectedPermissions.includes(
                                                    permission.name,
                                                ),
                                        )}
                                        onChange={() =>
                                            handleGroupToggle(groupPermissions)
                                        }
                                        className="rounded border-gray-300 text-[#f9322c] focus:ring-[#f9322c] dark:border-gray-700 dark:bg-gray-900"
                                    />
                                    Select all
                                </label>
                            </div>
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                                {groupPermissions.map((permission) => {
                                    const isChecked =
                                        selectedPermissions.includes(
                                            permission.name,
                                        );
                                    const permissionLabel =
                                        permission.name.split('.')[1] ??
                                        permission.name;

                                    return (
                                        <label
                                            key={permission.id}
                                            className={`flex cursor-pointer items-start gap-2 rounded-md border p-2 transition-colors select-none ${
                                                isChecked
                                                    ? 'border-[#f9322c]/40 bg-[#f9322c]/5 dark:border-[#f9322c]/50 dark:bg-[#f9322c]/10'
                                                    : 'border-gray-200 bg-white hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800/40 dark:hover:bg-gray-800'
                                            }`}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={isChecked}
                                                onChange={() =>
                                                    handleToggle(
                                                        permission.name,
                                                    )
                                                }
                                                className="mt-0.5 rounded border-gray-300 text-[#f9322c] focus:ring-[#f9322c] dark:border-gray-700 dark:bg-gray-900"
                                            />
                                            <div className="flex flex-col">
                                                <span className="text-xs font-medium text-gray-900 capitalize dark:text-gray-100">
                                                    {permissionLabel.replace(
                                                        /[-_]/g,
                                                        ' ',
                                                    )}
                                                </span>
                                                <span className="text-[10px] text-gray-500 dark:text-gray-400">
                                                    Guard:{' '}
                                                    {permission.guard_name}
                                                </span>
                                            </div>
                                        </label>
                                    );
                                })}
                            </div>
                        </section>
                    ),
                )}
            </div>

            {error && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                    {error}
                </p>
            )}
        </div>
    );
}
