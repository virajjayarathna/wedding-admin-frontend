'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LayoutDashboard, Settings, Users, Heart, ExternalLink, KeyRound } from 'lucide-react';
import { PortalShell } from '@/components/layout/portal-shell';
import { useSession } from '@/features/auth/use-session';
import { useWedding } from '@/features/wedding/hooks';
import { ChangePasswordDialog } from '@/features/auth/change-password-dialog';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/wedding/edit', label: 'Wedding Editor', icon: Settings },
  { href: '/guests', label: 'Guests & RSVP', icon: Users },
];

const GUEST_BASE_URL = process.env.NEXT_PUBLIC_GUEST_BASE_URL || 'http://localhost:3001';

export default function AdminPortalLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const session = useSession();
  const { data: wedding } = useWedding();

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
        wedding?.weddingSlug ? (
          <a
            href={`${GUEST_BASE_URL}/invite/${wedding.weddingSlug}`}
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
