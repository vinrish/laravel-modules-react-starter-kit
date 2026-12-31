<?php

declare(strict_types=1);

namespace Modules\Role\Enums;

enum PermissionName: string
{
    case ViewAllUsers = 'users.view-all';
    case ViewUser = 'users.view';
    case CreateUser = 'users.create';
    case EditUser = 'users.edit';
    case UpdateUser = 'users.update';
    case DeleteUser = 'users.delete';
    case ActivateUser = 'users.activate';
    case DeactivateUser = 'users.deactivate';
    case ViewAllRoles = 'roles.view-all';
    case ViewRole = 'roles.view';
    case CreateRole = 'roles.create';
    case EditRole = 'roles.edit';
    case DeleteRole = 'roles.delete';
    case ViewAllActivityLogs = 'activity-logs.view-all';
    case ViewActivityLog = 'activity-logs.view';
    case ViewModuleInstaller = 'modules.view';
    case InstallModule = 'modules.install';
    case UpdateModule = 'modules.update';
    case DeleteModule = 'modules.delete';
    case ViewWebsite = 'website.view';
    case UpdateWebsite = 'website.update';
    case UploadWebsiteImage = 'website.images.upload';
    case ViewSystemSettings = 'settings.view';
    case UpdateSystemSettings = 'settings.update';
    case CreateWhitelistedIp = 'settings.ips.create';
    case UpdateWhitelistedIp = 'settings.ips.update';
    case DeleteWhitelistedIp = 'settings.ips.delete';
    case ToggleWhitelistedIp = 'settings.ips.toggle';
    case ToggleIpWhitelist = 'settings.ips.toggle-whitelist';
    case ViewReports = 'view reports';
    case ManageAssessments = 'manage assessments';
    case SubmitAssessments = 'submit assessments';
    case ViewAssessments = 'view assessments';
    case ViewChildProgress = 'view child progress';

    /**
     * Get all permission values.
     *
     * @return array<int, string>
     */
    public static function values(): array
    {
        return array_map(static fn (self $permission): string => $permission->value, self::cases());
    }
}
