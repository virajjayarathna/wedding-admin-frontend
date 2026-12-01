'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LayoutDashboard, Settings, Users, Heart, ExternalLink, KeyRound } from 'lucide-react';
import { PortalShell } from '@/components/layout/portal-shell';
import { useSession } from '@/features/auth/use-session';
import { useWedding, usePreviewUrl } from '@/features/wedding/hooks';
import { ChangePasswordDialog } from '@/features/auth/change-password-dialog';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/wedding/edit', label: 'Wedding Editor', icon: Settings },
  { href: '/guests', label: 'Guests & RSVP', icon: Users },
];

export default function AdminPortalLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const session = useSession();
  const { data: wedding } = useWedding();
  const previewUrl = usePreviewUrl(!!wedding);

  useEffect(() => {
    if (session.isSuccess && session.data?.role !== 'ADMIN') {
      router.replace('/login');
    }
  }, [session.isSuccess, session.data, router]);

  if (!session.data || session.data.role !== 'ADMIN') return null;

  return (
    <PortalShell
      theme="rose"
      brandMark={<Heart className="size-4 fill-current" />}
      portalTitle={session.data.displayName || 'Wedding Portal'}
      portalSubtitle="Admin Portal"
      nav={NAV}
      userEmail={session.data.email}
      accountAction={
        <ChangePasswordDialog
          trigger={
            <button className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13.5px] font-medium text-sidebar-foreground/70 transition-colors hover:bg-white/5 hover:text-sidebar-foreground">
              <KeyRound className="size-4" />
              Change Password
            </button>
          }
        />
      }
      loginRoute="/login"
      footerExtra={
        previewUrl ? (
          <a
            href={previewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13.5px] font-medium text-sidebar-foreground/70 transition-colors hover:bg-white/5 hover:text-sidebar-foreground"
          >
            <ExternalLink className="size-4" />
            Preview Page
          </a>
        ) : null
      }
    >
      {children}
    </PortalShell>
  );
}
