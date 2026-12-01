import { Link, router, usePage } from '@inertiajs/react';
import type { SharedData } from '@/types';
import { LogOut, User, Settings2 } from 'lucide-react';

export default function NavFooter() {
    const { auth } = usePage<SharedData>().props;
    const user = auth?.user;

    const handleLogout = () => {
        router.post('/logout');
    };

    if (!user) {
        return null;
    }

    return (
        <div className="flex flex-col gap-2">
            <Link
                href="/profile"
                className="group flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-sidebar-accent"
                title="Manage Profile"
            >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-xs font-semibold text-primary">
                    {user.avatar_url || user.avatar ? (
                        <img
                            src={
                                user.avatar_url ||
                                (user.avatar ? `/storage/${user.avatar}` : '')
                            }
                            alt={user.name}
                            className="h-full w-full object-cover"
                        />
                    ) : user.name ? (
                        user.name.charAt(0).toUpperCase()
                    ) : (
                        <User className="h-4 w-4" />
                    )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col text-left">
                    <span className="truncate text-xs font-medium text-sidebar-foreground group-hover:text-sidebar-accent-foreground">
                        {user.name}
                    </span>
                    <span className="truncate text-[11px] text-muted-foreground">
                        {user.email}
                    </span>
                </div>
                <Settings2 className="h-3.5 w-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
            </Link>
            <button
                type="button"
                onClick={handleLogout}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
            >
                <LogOut className="h-4 w-4 shrink-0" />
                <span>Sign out</span>
            </button>
        </div>
    );
}
