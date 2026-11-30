'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LogOut, ChevronRight, type LucideIcon } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useLogout } from '@/features/auth/use-logout';

export interface PortalNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

interface PortalShellProps {
  theme?: 'rose' | 'gold';
  brandMark: ReactNode;
  portalTitle: string;
  portalSubtitle: string;
  nav: PortalNavItem[];
  userEmail: string;
  footerExtra?: ReactNode;
  accountAction?: ReactNode;
  loginRoute: string;
  children: ReactNode;
}

export function PortalShell({
  theme = 'rose',
  brandMark,
  portalTitle,
  portalSubtitle,
  nav,
  userEmail,
  footerExtra,
  accountAction,
  loginRoute,
  children,
}: PortalShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const logout = useLogout();

  function handleLogout() {
    logout.mutate(undefined, {
      onSuccess: () => {
        toast.success('Signed out');
        router.push(loginRoute);
      },
    });
  }

  return (
    <div className={cn('flex min-h-screen', theme === 'gold' && 'theme-superadmin')}>
      <aside className="sticky top-0 flex h-screen w-56 shrink-0 flex-col bg-sidebar px-2.5 py-4 text-sidebar-foreground">
        <div className="mb-6 flex items-center gap-2.5 px-2.5 py-2">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground shadow">
            {brandMark}
          </div>
          <div className="min-w-0">
            <div className="truncate font-heading text-[13px] font-bold">{portalTitle}</div>
            <div className="text-[11px] text-sidebar-foreground/60">{portalSubtitle}</div>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-0.5">
          {nav.map(({ href, label, icon: Icon }) => {
            const active = href === nav[0]?.href ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  'flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13.5px] font-medium text-sidebar-foreground/70 transition-colors hover:bg-white/5 hover:text-sidebar-foreground',
                  active && 'bg-sidebar-accent text-sidebar-accent-foreground'
                )}
              >
                <Icon className="size-4" />
                {label}
                {active && <ChevronRight className="ml-auto size-3.5 opacity-50" />}
              </Link>
            );
          })}
          {footerExtra}
        </nav>

        <div className="border-t border-sidebar-border pt-2.5">
          <div className="px-3 py-2">
            <div className="text-[11px] text-sidebar-foreground/50">Signed in as</div>
            <div className="truncate text-xs text-sidebar-foreground/80">{userEmail}</div>
          </div>
          {accountAction}
          <button
            onClick={handleLogout}
            disabled={logout.isPending}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13.5px] font-medium text-destructive/90 transition-colors hover:bg-destructive/10 disabled:opacity-50"
          >
            <LogOut className="size-4" />
            Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto bg-background">
        <div className="mx-auto max-w-6xl p-7">{children}</div>
      </main>
    </div>
  );
}
