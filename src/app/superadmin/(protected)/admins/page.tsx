'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { createColumnHelper } from '@tanstack/react-table';
import { Search, Plus, ChevronLeft, ChevronRight, Pencil } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DataTable, tableFeaturesConfig } from '@/components/data-table';
import { AdminStatusBadge } from '@/components/status-badge';
import { CEREMONY_TYPE_LABELS, type Admin } from '@/lib/types';
import { useAdmins } from '@/features/admins/hooks';

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'TRIAL', label: 'Trial' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'EXPIRED', label: 'Expired' },
  { value: 'SUSPENDED', label: 'Suspended' },
];

const LIMIT = 20;
const columnHelper = createColumnHelper<typeof tableFeaturesConfig, Admin>();

const columns = columnHelper.columns([
  columnHelper.display({
    id: 'admin',
    header: 'Admin',
    cell: ({ row }) => (
      <div>
        <div className="font-medium">{row.original.displayName}</div>
        <div className="text-xs text-muted-foreground">{row.original.email}</div>
      </div>
    ),
  }),
  columnHelper.accessor('status', {
    header: 'Status',
    cell: ({ getValue }) => <AdminStatusBadge status={getValue()} />,
  }),
  columnHelper.accessor('subscriptionEnd', {
    header: 'Subscription End',
    cell: ({ getValue }) => {
      const value = getValue();
      return <span className="text-[13px] text-muted-foreground">{value ? format(new Date(value), 'MMM d, yyyy') : '—'}</span>;
    },
  }),
  columnHelper.display({
    id: 'wedding',
    header: 'Wedding',
    cell: ({ row }) =>
      row.original.wedding ? (
        <span className="text-[13px] text-muted-foreground">
          {row.original.wedding.brideName} &amp; {row.original.wedding.groomName}
        </span>
      ) : (
        <span className="text-[13px] text-muted-foreground/60">Not set up</span>
      ),
  }),
  columnHelper.accessor('ceremonyType', {
    header: 'Ceremony',
    cell: ({ getValue }) => <span className="text-[13px] text-muted-foreground">{CEREMONY_TYPE_LABELS[getValue()]}</span>,
  }),
  columnHelper.display({
    id: 'guests',
    header: 'Guests',
    cell: ({ row }) => <span className="text-[13px] text-muted-foreground">{row.original.wedding?._count?.guests ?? '—'}</span>,
  }),
  columnHelper.display({
    id: 'actions',
    header: '',
    cell: ({ row }) => (
      <Button variant="ghost" size="icon-sm" asChild>
        <Link href={`/superadmin/admins/${row.original.id}`} title="Edit">
          <Pencil className="size-3.5" />
        </Link>
      </Button>
    ),
  }),
]);

export default function AdminsListPage() {
  const searchParams = useSearchParams();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(searchParams.get('status') || '');

  const { data, isPending, isPlaceholderData } = useAdmins({ page, limit: LIMIT, search: search || undefined, status: status || undefined });
  const pages = data ? Math.ceil(data.total / LIMIT) : 0;

  return (
    <div className="animate-fade-in space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold">Admin Accounts</h1>
          <p className="mt-1 text-sm text-muted-foreground">{data?.total ?? 0} total clients</p>
        </div>
        <Button asChild>
          <Link href="/superadmin/admins/new">
            <Plus className="size-4" />
            New Admin
          </Link>
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-52 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-8"
            placeholder="Search by name or email…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <Tabs
          value={status}
          onValueChange={(v) => {
            setStatus(v);
            setPage(1);
          }}
        >
          <TabsList>
            {STATUS_FILTERS.map((f) => (
              <TabsTrigger key={f.value} value={f.value}>
                {f.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <DataTable columns={columns} data={data?.admins ?? []} isLoading={isPending} emptyMessage="No admins found" />

      {pages > 1 && (
        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" size="icon-sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
            <ChevronLeft className="size-4" />
          </Button>
          <span className="text-[13px] text-muted-foreground">
            Page {page} of {pages}
          </span>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setPage((p) => Math.min(pages, p + 1))}
            disabled={page === pages || isPlaceholderData}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
