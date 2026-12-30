import { usePage } from '@inertiajs/react';
import AppLogo from '@/components/app-logo';
import NavMain from '@/components/nav-main';
import NavUser from '@/components/nav-user';
import {
    getNavbarFrameClass,
    getNavbarHeightClass,
    getNavbarPositionClass,
    getNavbarThemeStyle,
} from '@/lib/navigation-appearance';
import type { NavItem, SharedData } from '@/types';

export default function AppHeader() {
    const { auth, settings = {} } = usePage<SharedData>().props;
    const { url } = usePage();
    const user = auth?.user;

    const isAdmin = user?.roles?.includes('admin') ?? false;
    const canViewAllRoles =
        user?.permissions?.includes('roles.view-all') ?? false;
    const canCreateRole = user?.permissions?.includes('roles.create') ?? false;

    const navItems: NavItem[] = [
        ...(isAdmin
            ? [
                  {
                      id: 'admin-dashboard',
                      title: 'Admin Dashboard',
                      href: '/admin/dashboard',
                      isActive: url.startsWith('/admin'),
                  },
              ]
            : [
                  {
                      id: 'home',
                      title: 'Home',
                      href: '/',
                      isActive: url === '/',
                  },
              ]),
        ...(canViewAllRoles
            ? [
                  {
                      id: 'roles',
                      title: 'Roles',
                      href: '/roles',
                      isActive: url.startsWith('/roles'),
                  },
                  {
                      id: 'permissions',
                      title: 'Permissions',
                      href: '/permissions',
                      isActive: url.startsWith('/permissions'),
                  },
              ]
            : []),
        ...(canCreateRole && !canViewAllRoles
            ? [
                  {
                      id: 'create-role',
                      title: 'Create Role',
                      href: '/roles/create',
                      isActive: url === '/roles/create',
                  },
              ]
            : []),
    ];
    const itemPositions = new Map(
        (settings.navbar_item_order ?? []).map((id, index) => [id, index]),
    );
    navItems.sort(
        (first, second) =>
            (itemPositions.get(first.id ?? '') ?? Number.MAX_SAFE_INTEGER) -
            (itemPositions.get(second.id ?? '') ?? Number.MAX_SAFE_INTEGER),
    );

    const navbarLayout = settings.navbar_layout ?? 'attached';
    const navbarPosition = settings.navbar_position ?? 'top';
    const navbarBehavior = settings.navbar_behavior ?? 'automatic';
    const navbarDensity = settings.navbar_density ?? 'comfortable';
    const navbarTheme =
        settings.theme_design && settings.theme_design !== 'classic'
            ? 'default'
            : settings.navbar_theme;

    return (
        <header
            style={getNavbarThemeStyle(navbarTheme)}
            className={`isolate z-50 flex items-center justify-between bg-navbar text-navbar-foreground ${getNavbarPositionClass(navbarLayout, navbarPosition, navbarBehavior)} ${getNavbarFrameClass(navbarLayout, navbarPosition)} ${getNavbarHeightClass(navbarDensity)}`}
        >
            <div className="flex items-center gap-6">
                <AppLogo />
                <NavMain
                    items={navItems}
                    className="hidden md:flex md:items-center md:gap-1"
                    density={navbarDensity}
                    variant="header"
                />
            </div>

            <div className="flex items-center gap-3">
                <NavUser variant="navbar" />
            </div>
        </header>
    );
}
