import { usePage } from '@inertiajs/react';
import type { ComponentType } from 'react';
import { useSidebar } from '@/components/app-shell';
import NavMain from '@/components/nav-main';
import { Sidebar, SidebarContent } from '@/components/ui/sidebar';
import {
    getNavigationThemeStyle,
    getSidebarPositionStyle,
} from '@/lib/navigation-appearance';
import type { NavGroup, NavItem, SharedData } from '@/types';
import {
    LayoutDashboard,
    Users,
    User,
    ShieldCheck,
    KeyRound,
    Settings,
    ClipboardList,
    Globe,
    X,
    Boxes,
    Package,
    BookOpen,
    FileText,
    Puzzle,
} from 'lucide-react';

export default function AppSidebar() {
    const {
        auth,
        sidebar_navigation: sidebarNavigation = [],
        settings = {},
    } = usePage<SharedData>().props;
    const { url } = usePage();
    const { isOpen, setIsOpen } = useSidebar();
    const user = auth?.user;

    const isAdmin = user?.roles?.includes('admin') ?? false;
    const userPermissions = new Set(user?.permissions ?? []);
    const canViewAllRoles = userPermissions.has('roles.view-all');
    const currentPath = url.split('?')[0].replace(/\/$/, '') || '/';
    const sidebarTheme =
        settings.theme_design && settings.theme_design !== 'classic'
            ? 'default'
            : (settings.sidebar_theme ?? 'default');
    const sidebarLayout = settings.sidebar_layout ?? 'attached';
    const sidebarPosition = settings.sidebar_position ?? 'left';
    const sidebarFontSize = settings.sidebar_font_size ?? 'compact';
    const navbarAtBottom = settings.navbar_position === 'bottom';
    const navbarLayout = settings.navbar_layout ?? 'attached';
    const navbarDensity = settings.navbar_density ?? 'comfortable';
    const navbarBehavior = settings.navbar_behavior ?? 'automatic';
    const moduleIcons: Record<string, ComponentType<{ className?: string }>> = {
        BookOpen,
        Boxes,
        ClipboardList,
        FileText,
        Globe,
        KeyRound,
        LayoutDashboard,
        Package,
        Puzzle,
        Settings,
        ShieldCheck,
        Users,
        User,
    };

    const mainItems: NavItem[] = isAdmin
        ? []
        : [
              {
                  title: 'Dashboard',
                  href: '/',
                  icon: LayoutDashboard,
                  isActive: currentPath === '/',
              },
          ];

    const navGroups: NavGroup[] = isAdmin
        ? sidebarNavigation
              .filter((section) => section.enabled)
              .map((section) => ({
                  heading: section.heading ?? undefined,
                  items: section.items
                      .filter((item) => {
                          if (
                              item.permission &&
                              !userPermissions.has(item.permission)
                          ) {
                              return false;
                          }

                          return !(
                              item.id === 'role-create' && canViewAllRoles
                          );
                      })
                      .map((item) => ({
                          title: item.title,
                          href: item.href,
                          icon: moduleIcons[item.icon] ?? Package,
                          isActive:
                              currentPath === item.href ||
                              currentPath.startsWith(`${item.href}/`) ||
                              (item.id === 'admin-users' &&
                                  currentPath.startsWith('/users')) ||
                              (item.id === 'role-roles' &&
                                  currentPath.startsWith('/admin/roles')) ||
                              (item.id === 'role-permissions' &&
                                  currentPath.startsWith(
                                      '/admin/permissions',
                                  )) ||
                              (item.id === 'admin-settings' &&
                                  currentPath.startsWith('/admin/settings')) ||
                              (item.id === 'admin-dashboard' &&
                                  (currentPath === '/admin' ||
                                      currentPath.startsWith(
                                          '/admin/dashboard/',
                                      ))),
                      })),
              }))
              .filter((group) => group.items.length > 0)
        : [];

    const isRight = sidebarPosition === 'right';
    const sidebarPositionClass = isRight
        ? `right-0 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`
        : `left-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`;
    const sidebarLayoutClass =
        sidebarLayout === 'floating'
            ? `lg:my-3 ${isRight ? 'lg:mr-3' : 'lg:ml-3'} lg:rounded-2xl lg:border lg:border-sidebar-border lg:shadow-xl`
            : sidebarLayout === 'inset'
              ? `lg:my-2 ${isRight ? 'lg:mr-2' : 'lg:ml-2'} lg:rounded-xl lg:border lg:border-sidebar-border lg:shadow-sm`
              : 'border-0';
    const sidebarPositionStyle = getSidebarPositionStyle(
        sidebarLayout,
        navbarLayout,
        navbarAtBottom ? 'bottom' : 'top',
        navbarDensity,
        navbarBehavior,
    );
    const sidebarStyle = Object.assign(
        {},
        getNavigationThemeStyle(sidebarTheme) ?? {},
        sidebarPositionStyle,
    );
    const mobileTopPaddingClass = navbarAtBottom
        ? 'pt-0'
        : 'pt-[var(--sidebar-mobile-top)]';

    return (
        <>
            {/* Mobile Sidebar Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs transition-opacity lg:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Sidebar Navigation */}
            <Sidebar
                style={sidebarStyle}
                className={`fixed top-0 bottom-[var(--sidebar-mobile-bottom)] z-50 flex h-auto shrink-0 flex-col transition-transform duration-200 ease-in-out ${mobileTopPaddingClass} lg:sticky lg:inset-y-auto lg:top-[var(--sidebar-sticky-top)] lg:h-[var(--sidebar-sticky-height)] lg:translate-x-0 lg:pt-0 ${sidebarPositionClass} ${sidebarLayoutClass}`}
            >
                {/* Mobile Header */}
                <div className="flex items-center justify-between border-b border-sidebar-border p-4 lg:hidden">
                    <span className="text-sm font-semibold tracking-wider text-muted-foreground uppercase">
                        Navigation
                    </span>
                    <button
                        type="button"
                        onClick={() => setIsOpen(false)}
                        className="rounded-lg p-1.5 text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus:outline-none"
                        aria-label="Close sidebar"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <SidebarContent>
                    <NavMain
                        items={mainItems}
                        groups={navGroups}
                        onItemClick={() => setIsOpen(false)}
                        density={sidebarFontSize}
                        className={
                            sidebarFontSize === 'compact'
                                ? 'space-y-2'
                                : 'space-y-4'
                        }
                    />
                </SidebarContent>

                {/*<SidebarFooter>*/}
                {/*    <NavFooter />*/}
                {/*</SidebarFooter>*/}
            </Sidebar>
        </>
    );
}
