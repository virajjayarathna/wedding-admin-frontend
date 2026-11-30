'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { createColumnHelper } from '@tanstack/react-table';
import { Plus, Search, Trash2, MessageCircle, Download, Upload, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DataTable, tableFeaturesConfig } from '@/components/data-table';
import { RsvpStatusBadge } from '@/components/status-badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import type { Guest, WhatsAppLinkData } from '@/lib/types';
import { useWedding } from '@/features/wedding/hooks';
import { useGuests, useDeleteGuest, useToggleGuestSent, useWhatsAppLink, useBulkImportCsv } from '@/features/guests/hooks';
import { GuestFormDialog } from '@/features/guests/guest-form-dialog';
import { WhatsAppDialog } from '@/features/guests/whatsapp-dialog';

const TITLE_LABELS: Record<string, string> = { MR: 'Mr.', MRS: 'Mrs.', MR_AND_MRS: 'Mr. & Mrs.', MS: 'Ms.', DR: 'Dr.' };
const RSVP_FILTERS = ['ALL', 'PENDING', 'ATTENDING', 'DECLINING', 'MAYBE'] as const;

const columnHelper = createColumnHelper<typeof tableFeaturesConfig, Guest>();

function buildColumns(
  onEdit: (g: Guest) => void,
  onWhatsApp: (id: string) => void,
  onDelete: (g: Guest) => void,
  onToggleSent: (id: string, sent: boolean) => void
) {
  return columnHelper.columns([
    columnHelper.display({
      id: 'guest',
      header: 'Guest',
      cell: ({ row }) => {
        const g = row.original;
        return (
          <div>
            <div className="font-medium">
              {TITLE_LABELS[g.title] || g.title} {g.firstName} {g.lastName}
              {g.isFamily ? ' and Family' : ''}
            </div>
            {g.dietaryNotes && <div className="mt-0.5 text-[11px] text-muted-foreground">🍽 {g.dietaryNotes}</div>}
          </div>
        );
      },
    }),
    columnHelper.accessor('phone', {
      header: 'Phone',
      cell: ({ getValue }) => <span className="text-[13px] text-muted-foreground">{getValue() || '—'}</span>,
    }),
    columnHelper.accessor('maxAttendants', {
      header: 'Max',
      cell: ({ getValue }) => <span className="text-[13px] text-muted-foreground">{getValue()}</span>,
    }),
    columnHelper.display({
      id: 'sent',
      header: 'Sent',
      cell: ({ row }) => (
        <input
          type="checkbox"
          checked={row.original.sent}
          onChange={(e) => onToggleSent(row.original.id, e.target.checked)}
          title="Mark invite as sent"
          className="size-4 cursor-pointer"
        />
      ),
    }),
    columnHelper.display({
      id: 'rsvp',
      header: 'RSVP',
      cell: ({ row }) => {
        const g = row.original;
        return (
          <div className="flex items-center gap-1.5">
            <RsvpStatusBadge status={g.rsvpStatus} />
            {g.rsvpUpdatedBy && (
              <span
                title={`Last set by ${g.rsvpUpdatedBy === 'ADMIN' ? 'admin' : 'guest'}${g.rsvpSubmittedAt ? ` on ${new Date(g.rsvpSubmittedAt).toLocaleString()}` : ''}`}
                className="text-[10px] text-muted-foreground"
              >
                {g.rsvpUpdatedBy === 'ADMIN' ? '(admin)' : '(guest)'}
              </span>
            )}
          </div>
        );
      },
    }),
    columnHelper.display({
      id: 'attendingCount',
      header: 'Attending',
      cell: ({ row }) => (
        <span className="text-[13px] text-muted-foreground">
          {row.original.rsvpStatus === 'ATTENDING' ? (row.original.attendingCount ?? '—') : '—'}
        </span>
      ),
    }),
    columnHelper.display({
      id: 'actions',
      header: '',
      cell: ({ row }) => (
        <div className="flex gap-1">
          <Button variant="ghost" size="icon-sm" title="Edit guest" onClick={() => onEdit(row.original)}>
            <Pencil className="size-3.5" />
          </Button>
          <Button variant="ghost" size="icon-sm" title="Send WhatsApp invite" onClick={() => onWhatsApp(row.original.id)}>
            <MessageCircle className="size-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            title="Delete guest"
            className="text-destructive hover:text-destructive"
            onClick={() => onDelete(row.original)}
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      ),
    }),
  ]);
}

export default function GuestsPage() {
  const searchParams = useSearchParams();
  const [search, setSearch] = useState('');
  const [rsvpFilter, setRsvpFilter] = useState<string>('ALL');
  const [formOpen, setFormOpen] = useState(searchParams.get('action') === 'add');
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);
  const [deletingGuest, setDeletingGuest] = useState<Guest | null>(null);
  const [whatsAppData, setWhatsAppData] = useState<WhatsAppLinkData | null>(null);

  const { data: wedding } = useWedding();
  const { data, isPending } = useGuests({
    search: search || undefined,
    rsvpStatus: rsvpFilter === 'ALL' ? undefined : rsvpFilter,
  });
  const deleteGuest = useDeleteGuest();
  const toggleSent = useToggleGuestSent();
  const whatsAppLink = useWhatsAppLink();
  const bulkImport = useBulkImportCsv();

  function handleToggleSent(id: string, sent: boolean) {
    toggleSent.mutate({ id, sent }, { onError: (error) => toast.error(error.message) });
  }

  function handleWhatsApp(id: string) {
    whatsAppLink.mutate(id, {
      onSuccess: setWhatsAppData,
      onError: (error) => toast.error(error.message),
    });
  }

  function handleDelete() {
    if (!deletingGuest) return;
    deleteGuest.mutate(deletingGuest.id, {
      onSuccess: () => {
        toast.success('Guest removed');
        setDeletingGuest(null);
      },
      onError: (error) => toast.error(error.message),
    });
  }

  async function handleCsvImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    bulkImport.mutate(text, {
      onSuccess: (result) => toast.success(`Imported ${result.created} guests!`),
      onError: (error) => toast.error(error.message),
    });
    e.target.value = '';
  }

  const columns = buildColumns(setEditingGuest, handleWhatsApp, setDeletingGuest, handleToggleSent);

  return (
    <div className="animate-fade-in space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold">Guests &amp; RSVP</h1>
          <p className="mt-1 text-sm text-muted-foreground">{data?.total ?? 0} total guests</p>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" asChild>
            <a href="/api/proxy/admin/guests/csv-template" download title="Download CSV template">
              <Download className="size-3.5" />
              Template
            </a>
          </Button>
          <Button variant="secondary" size="sm" disabled={bulkImport.isPending} className="relative" asChild>
            <label>
              <Upload className="size-3.5" />
              {bulkImport.isPending ? 'Importing…' : 'Import CSV'}
              <input
                type="file"
                accept=".csv"
                className="absolute inset-0 cursor-pointer opacity-0"
                onChange={handleCsvImport}
                disabled={bulkImport.isPending}
              />
            </label>
          </Button>
          <Button size="sm" onClick={() => setFormOpen(true)}>
            <Plus className="size-3.5" />
            Add Guest
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-52 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-8" placeholder="Search guests…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Tabs value={rsvpFilter} onValueChange={setRsvpFilter}>
          <TabsList>
            {RSVP_FILTERS.map((f) => (
              <TabsTrigger key={f} value={f}>
                {f === 'ALL' ? 'All' : f}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <DataTable
        columns={columns}
        data={data?.guests ?? []}
        isLoading={isPending}
        emptyMessage='No guests found. Click "+ Add Guest" to get started.'
      />

      <GuestFormDialog
        open={formOpen || !!editingGuest}
        onOpenChange={(open) => {
          if (!open) {
            setFormOpen(false);
            setEditingGuest(null);
          }
        }}
        guest={editingGuest}
        rsvpContacts={wedding?.rsvpContacts ?? []}
      />

      <WhatsAppDialog data={whatsAppData} onOpenChange={(open) => !open && setWhatsAppData(null)} />

      <AlertDialog open={!!deletingGuest} onOpenChange={(open) => !open && setDeletingGuest(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete {deletingGuest?.firstName} {deletingGuest?.lastName}?
            </AlertDialogTitle>
            <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
