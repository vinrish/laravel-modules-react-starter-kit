import { usePage } from '@inertiajs/react';
import type { ComponentType } from 'react';
import { useSidebar } from '@/components/app-shell';
import NavMain from '@/components/nav-main';
import NavFooter from '@/components/nav-footer';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
} from '@/components/ui/sidebar';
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
import { index as adminModulesIndex } from '@/routes/admin/modules';

export default function AppSidebar() {
    const { auth, module_navigation: moduleNavigation = [] } =
        usePage<SharedData>().props;
    const { url } = usePage();
    const { isOpen, setIsOpen } = useSidebar();
    const user = auth?.user;

    const isAdmin = user?.roles?.includes('admin') ?? false;
    const userPermissions = new Set(user?.permissions ?? []);
    const canViewAllUsers = userPermissions.has('users.view-all');
    const canViewAllRoles = userPermissions.has('roles.view-all');
    const canCreateRole = userPermissions.has('roles.create');
    const currentPath = url.split('?')[0].replace(/\/$/, '') || '/';
    const moduleIcons: Record<string, ComponentType<{ className?: string }>> = {
        BookOpen,
        Boxes,
        ClipboardList,
        FileText,
        Globe,
        LayoutDashboard,
        Package,
        Puzzle,
        Settings,
        ShieldCheck,
        Users,
    };

    const mainItems: NavItem[] = isAdmin
        ? [
              {
                  title: 'Admin Dashboard',
                  href: '/admin/dashboard',
                  icon: LayoutDashboard,
                  isActive:
                      currentPath === '/admin' ||
                      currentPath === '/admin/dashboard' ||
                      currentPath.startsWith('/admin/dashboard/'),
              },
          ]
        : [
              {
                  title: 'Dashboard',
                  href: '/',
                  icon: LayoutDashboard,
                  isActive: currentPath === '/',
              },
          ];

    const navGroups: NavGroup[] = [
        {
            heading: 'Accounts',
            items: [
                ...(canViewAllUsers
                    ? [
                          {
                              title: 'Users',
                              href: '/admin/users',
                              icon: Users,
                              isActive:
                                  currentPath.startsWith('/admin/users') ||
                                  currentPath.startsWith('/users'),
                          },
                      ]
                    : []),
                {
                    title: 'My Profile',
                    href: '/profile',
                    icon: User,
                    isActive:
                        currentPath === '/profile' ||
                        currentPath.startsWith('/profile/'),
                },
            ],
        },
        ...(canViewAllRoles || canCreateRole || isAdmin
            ? [
                  {
                      heading: 'Settings',
                      items: [
                          ...(canViewAllRoles
                              ? [
                                    {
                                        title: 'Roles',
                                        href: '/roles',
                                        icon: ShieldCheck,
                                        isActive:
                                            currentPath.startsWith('/roles') ||
                                            currentPath.startsWith(
                                                '/admin/roles',
                                            ),
                                    },
                                    {
                                        title: 'Permissions',
                                        href: '/permissions',
                                        icon: KeyRound,
                                        isActive:
                                            currentPath.startsWith(
                                                '/permissions',
                                            ) ||
                                            currentPath.startsWith(
                                                '/admin/permissions',
                                            ),
                                    },
                                ]
                              : []),
                          ...(canCreateRole && !canViewAllRoles
                              ? [
                                    {
                                        title: 'Create Role',
                                        href: '/roles/create',
                                        icon: ShieldCheck,
                                        isActive:
                                            currentPath === '/roles/create',
                                    },
                                ]
                              : []),
                          ...(isAdmin
                              ? [
                                    {
                                        title: 'System Settings',
                                        href: '/settings',
                                        icon: Settings,
                                        isActive:
                                            currentPath.startsWith(
                                                '/settings',
                                            ) ||
                                            currentPath.startsWith(
                                                '/admin/settings',
                                            ),
                                    },
                                ]
                              : []),
                      ],
                  },
              ]
            : []),
        ...(isAdmin
            ? [
                  {
                      heading: 'Modules',
                      items: [
                          {
                              title: 'Module manager',
                              href: adminModulesIndex.url(),
                              icon: Boxes,
                              isActive:
                                  currentPath.startsWith('/admin/modules'),
                          },
                      ],
                  },
                  ...moduleNavigation.map((group) => ({
                      heading: group.heading,
                      items: group.items.map((item) => ({
                          title: item.title,
                          href: item.href,
                          icon: moduleIcons[item.icon] ?? Package,
                          isActive:
                              currentPath === item.href ||
                              currentPath.startsWith(`${item.href}/`),
                      })),
                  })),
              ]
            : []),
    ];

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
                className={`fixed inset-y-0 left-0 z-50 flex flex-col pt-16 transition-transform duration-200 ease-in-out lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:translate-x-0 lg:pt-0 ${
                    isOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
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
                    />
                </SidebarContent>

                <SidebarFooter>
                    <NavFooter />
                </SidebarFooter>
            </Sidebar>
        </>
    );
}
