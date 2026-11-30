'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Users, UserCheck, UserX, Clock, Hash, CalendarDays, ShieldAlert, type LucideIcon } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertTitle, AlertDescription, AlertAction } from '@/components/ui/alert';
import { useWedding, useRsvpSummary } from '@/features/wedding/hooks';
import { useAuthStore } from '@/features/auth/store';
import { ChangePasswordDialog } from '@/features/auth/change-password-dialog';

function Countdown({ date }: { date: string }) {
  const [parts, setParts] = useState<{ days: number; hrs: number; min: number; sec: number } | null>(null);
  const [past, setPast] = useState(false);

  useEffect(() => {
    function tick() {
      const diff = new Date(date).getTime() - Date.now();
      if (diff <= 0) {
        setPast(true);
        return;
      }
      setParts({
        days: Math.floor(diff / 86400000),
        hrs: Math.floor((diff % 86400000) / 3600000),
        min: Math.floor((diff % 3600000) / 60000),
        sec: Math.floor((diff % 60000) / 1000),
      });
    }
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [date]);

  if (past) return <p className="text-sm text-muted-foreground">Wedding day has passed — congratulations! 🎉</p>;
  if (!parts) return <p className="text-sm text-muted-foreground">Calculating…</p>;

  return (
    <div className="flex gap-4">
      {Object.entries(parts).map(([label, value]) => (
        <div key={label} className="text-center">
          <div className="font-heading text-3xl leading-none font-bold text-primary">
            {String(value).padStart(2, '0')}
          </div>
          <div className="mt-1 text-[11px] text-muted-foreground uppercase">{label}</div>
        </div>
      ))}
    </div>
  );
}

const RSVP_COLORS = { attending: '#22c55e', declining: '#ef4444', pending: '#94a3b8', maybe: '#f59e0b' };

function StatCard({ label, value, color, icon: Icon }: { label: string; value: number; color: string; icon: LucideIcon }) {
  return (
    <Card>
      <CardContent className="p-5">
        <Icon className="size-5" style={{ color }} />
        <div className="mt-2.5 font-heading text-[28px] leading-none font-bold" style={{ color }}>
          {value}
        </div>
        <div className="mt-1 text-[13px] text-muted-foreground">{label}</div>
      </CardContent>
    </Card>
  );
}

export default function AdminDashboardPage() {
  const { data: wedding, isPending: weddingPending } = useWedding();
  const { data: rsvp } = useRsvpSummary();
  const mustChangePassword = useAuthStore((state) => state.user?.mustChangePassword);

  const pieData = rsvp
    ? [
        { name: 'Attending', value: rsvp.attending, color: RSVP_COLORS.attending },
        { name: 'Declining', value: rsvp.declining, color: RSVP_COLORS.declining },
        { name: 'Pending', value: rsvp.pending, color: RSVP_COLORS.pending },
        { name: 'Maybe', value: rsvp.maybe, color: RSVP_COLORS.maybe },
      ].filter((d) => d.value > 0)
    : [];

  const weddingDateFormatted = wedding?.weddingDate ? format(new Date(wedding.weddingDate), 'EEEE, MMMM d, yyyy') : null;

  if (weddingPending) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-6">
      {mustChangePassword && (
        <Alert>
          <ShieldAlert />
          <AlertTitle>Please change your password</AlertTitle>
          <AlertDescription>
            You&apos;re signing in with a temporary password. Set a new one to keep your account secure.
          </AlertDescription>
          <AlertAction>
            <ChangePasswordDialog trigger={<Button size="sm">Change Password</Button>} />
          </AlertAction>
        </Alert>
      )}

      <div>
        <h1 className="font-heading text-2xl font-bold">
          {wedding ? `${wedding.brideName} & ${wedding.groomName}` : 'Your Dashboard'}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {weddingDateFormatted ? `Wedding on ${weddingDateFormatted}` : 'Set up your wedding page to get started'}
        </p>
      </div>

      {!wedding && (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <div className="text-5xl">💍</div>
            <h2 className="text-xl font-semibold">Set Up Your Wedding Page</h2>
            <p className="max-w-sm text-sm text-muted-foreground">
              Start by creating your wedding details to generate your invitation link.
            </p>
            <Button size="lg" asChild>
              <Link href="/wedding/edit">Get Started →</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {rsvp && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          <StatCard label="Total Guests" value={rsvp.totalGuests} color="var(--color-primary)" icon={Users} />
          <StatCard label="Attending" value={rsvp.attending} color={RSVP_COLORS.attending} icon={UserCheck} />
          <StatCard label="Declining" value={rsvp.declining} color={RSVP_COLORS.declining} icon={UserX} />
          <StatCard label="Pending" value={rsvp.pending} color={RSVP_COLORS.pending} icon={Clock} />
          <StatCard label="Head Count" value={rsvp.totalConfirmedHeadcount} color="var(--color-info)" icon={Hash} />
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {wedding?.weddingDate && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="size-4.5 text-primary" />
                Countdown
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Countdown date={wedding.weddingDate} />
            </CardContent>
          </Card>
        )}

        {pieData.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>RSVP Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} dataKey="value" cx="50%" cy="50%" outerRadius={65} strokeWidth={0}>
                      {pieData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 flex flex-wrap gap-3">
                {pieData.map((d) => (
                  <div key={d.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span className="size-2 shrink-0 rounded-full" style={{ background: d.color }} />
                    {d.name} ({d.value})
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <Card>
        <CardContent className="flex flex-wrap gap-3 p-5">
          <Button variant="secondary" asChild>
            <Link href="/wedding/edit">Edit Wedding Page</Link>
          </Button>
          <Button variant="secondary" asChild>
            <Link href="/guests">Manage Guests</Link>
          </Button>
          <Button asChild>
            <Link href="/guests?action=add">+ Add Guest</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
