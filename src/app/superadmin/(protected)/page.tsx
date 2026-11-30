'use client';

import Link from 'next/link';
import { Users, UserCheck, UserX, Clock, ContactRound, type LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useDashboard } from '@/features/admins/hooks';

function StatCard({
  label,
  value,
  icon: Icon,
  color,
  href,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
  color: string;
  href?: string;
}) {
  const card = (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="flex items-center gap-4 p-5">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl" style={{ background: `color-mix(in oklab, ${color} 15%, transparent)`, color }}>
          <Icon className="size-5.5" />
        </div>
        <div>
          <div className="font-heading text-2xl font-bold" style={{ color }}>
            {value.toLocaleString()}
          </div>
          <div className="text-[13px] text-muted-foreground">{label}</div>
        </div>
      </CardContent>
    </Card>
  );
  return href ? (
    <Link href={href} className="block">
      {card}
    </Link>
  ) : (
    card
  );
}

export default function SuperAdminDashboardPage() {
  const { data, isPending } = useDashboard();

  return (
    <div className="animate-fade-in space-y-7">
      <div>
        <h1 className="font-heading text-2xl font-bold">Platform Overview</h1>
        <p className="mt-1 text-sm text-muted-foreground">System-wide metrics at a glance</p>
      </div>

      {isPending ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
      ) : data ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          <StatCard label="Total Admins" value={data.totalAdmins} icon={Users} color="var(--color-primary)" href="/superadmin/admins" />
          <StatCard label="Active" value={data.activeAdmins} icon={UserCheck} color="var(--color-success)" href="/superadmin/admins?status=ACTIVE" />
          <StatCard label="Expired" value={data.expiredAdmins} icon={Clock} color="var(--color-warning)" href="/superadmin/admins?status=EXPIRED" />
          <StatCard label="Suspended" value={data.suspendedAdmins} icon={UserX} color="var(--color-destructive)" href="/superadmin/admins?status=SUSPENDED" />
          <StatCard label="Total Guests" value={data.totalGuests} icon={ContactRound} color="var(--color-info)" />
        </div>
      ) : null}

      <Card>
        <CardContent className="p-5">
          <h2 className="mb-3 text-base font-semibold">Quick Actions</h2>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/superadmin/admins/new">+ Create New Admin</Link>
            </Button>
            <Button variant="secondary" asChild>
              <Link href="/superadmin/admins">View All Admins</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
