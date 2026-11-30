'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LayoutDashboard, Users, Crown } from 'lucide-react';
import { PortalShell } from '@/components/layout/portal-shell';
import { useSession } from '@/features/auth/use-session';

const NAV = [
  { href: '/superadmin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/superadmin/admins', label: 'Manage Admins', icon: Users },
];

export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const session = useSession();

  useEffect(() => {
    if (session.isSuccess && session.data?.role !== 'SUPER_ADMIN') {
      router.replace('/superadmin/login');
    }
  }, [session.isSuccess, session.data, router]);

  if (!session.data || session.data.role !== 'SUPER_ADMIN') return null;

  return (
    <PortalShell
      theme="gold"
      brandMark={<Crown className="size-4" />}
      portalTitle="Super Admin"
      portalSubtitle="Platform"
      nav={NAV}
      userEmail={session.data.email}
      loginRoute="/superadmin/login"
    >
      {children}
    </PortalShell>
  );
}
