import { usePage } from '@inertiajs/react';
import type { ComponentType } from 'react';
import { useSidebar } from '@/components/app-shell';
import NavMain from '@/components/nav-main';
import { Sidebar, SidebarContent } from '@/components/ui/sidebar';
import { getNavigationThemeStyle } from '@/lib/navigation-appearance';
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
    const sidebarTheme = settings.sidebar_theme ?? 'default';
    const sidebarLayout = settings.sidebar_layout ?? 'attached';
    const sidebarPosition = settings.sidebar_position ?? 'left';
    const sidebarFontSize = settings.sidebar_font_size ?? 'compact';
    const navbarAtBottom = settings.navbar_position === 'bottom';
    const navbarDensity = settings.navbar_density ?? 'comfortable';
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
            ? `lg:my-3 ${isRight ? 'lg:mr-3' : 'lg:ml-3'} lg:h-[calc(100vh-5.5rem)] lg:rounded-2xl lg:border lg:shadow-xl`
            : sidebarLayout === 'inset'
              ? `lg:my-2 ${isRight ? 'lg:mr-2' : 'lg:ml-2'} lg:h-[calc(100vh-5rem)] lg:rounded-xl lg:border lg:shadow-sm`
              : isRight
                ? 'border-r-0 border-l'
                : '';

    const headerOffsetClass = navbarAtBottom
        ? 'pt-0 lg:top-0 lg:h-screen'
        : navbarDensity === 'compact'
          ? 'pt-12 lg:top-12 lg:h-[calc(100vh-3rem)]'
          : 'pt-16 lg:top-16 lg:h-[calc(100vh-4rem)]';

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
                style={
                    getNavigationThemeStyle(sidebarTheme)
                }
                className={`fixed inset-y-0 z-50 flex flex-col transition-transform duration-200 ease-in-out lg:sticky lg:translate-x-0 ${headerOffsetClass} ${sidebarPositionClass} ${sidebarLayoutClass}`}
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
