'use client';

import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Field, FieldError, FieldGroup, FieldLabel, FieldDescription } from '@/components/ui/field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Guest, GuestTitle, RsvpContact, RsvpStatus } from '@/lib/types';
import { guestFormSchema, type GuestFormValues } from './schema';
import { useCreateGuest, useUpdateGuest, useRegenerateToken } from './hooks';

const PRESET_TITLES: GuestTitle[] = ['MR', 'MR_AND_MRS', 'MRS', 'MS', 'DR'];
const TITLE_LABELS: Record<string, string> = {
  MR: 'Mr.',
  MRS: 'Mrs.',
  MR_AND_MRS: 'Mr. & Mrs.',
  MS: 'Ms.',
  DR: 'Dr.',
};
const CUSTOM_TITLE = '__custom__';

function defaultsFor(guest: Guest | null): GuestFormValues {
  if (!guest) {
    return {
      title: 'MR',
      isFamily: false,
      firstName: '',
      lastName: '',
      phone: '',
      maxAttendants: 1,
      firstRsvpContactId: '',
      secondRsvpContactId: '',
    };
  }
  return {
    title: guest.title,
    isFamily: guest.isFamily,
    firstName: guest.firstName,
    lastName: guest.lastName,
    phone: guest.phone ?? '',
    maxAttendants: guest.maxAttendants,
    firstRsvpContactId: guest.firstRsvpContactId ?? '',
    secondRsvpContactId: guest.secondRsvpContactId ?? '',
    rsvpStatus: guest.rsvpStatus,
    attendingCount: guest.attendingCount ?? 1,
    dietaryNotes: guest.dietaryNotes ?? '',
    notes: guest.notes ?? '',
  };
}

interface GuestFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  guest: Guest | null;
  rsvpContacts: RsvpContact[];
}

export function GuestFormDialog({ open, onOpenChange, guest, rsvpContacts }: GuestFormDialogProps) {
  const isEdit = !!guest;
  const createGuest = useCreateGuest();
  const updateGuest = useUpdateGuest(guest?.id ?? '');
  const regenerateToken = useRegenerateToken();
  const [isCustomTitle, setIsCustomTitle] = useState(() => !!guest && !PRESET_TITLES.includes(guest.title as GuestTitle));

  const {
    control,
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<GuestFormValues>({ resolver: zodResolver(guestFormSchema), defaultValues: defaultsFor(guest) });

  useEffect(() => {
    if (open) {
      reset(defaultsFor(guest));
      setIsCustomTitle(!!guest && !PRESET_TITLES.includes(guest.title as GuestTitle));
    }
  }, [open, guest, reset]);

  const rsvpStatus = watch('rsvpStatus');
  const maxAttendants = watch('maxAttendants');
  const firstRsvpContactId = watch('firstRsvpContactId');
  const secondRsvpContactId = watch('secondRsvpContactId');

  const saving = createGuest.isPending || updateGuest.isPending;

  function onSubmit(values: GuestFormValues) {
    const mutation = isEdit ? updateGuest.mutate.bind(updateGuest) : createGuest.mutate.bind(createGuest);
    mutation(values as never, {
      onSuccess: () => {
        toast.success(isEdit ? 'Guest updated!' : 'Guest added!');
        onOpenChange(false);
      },
      onError: (error) => toast.error(error.message),
    });
  }

  function handleRegenerateToken() {
    if (!guest) return;
    regenerateToken.mutate(guest.id, {
      onSuccess: () => toast.success('Invite link regenerated — remember to resend it'),
      onError: (error) => toast.error(error.message),
    });
  }

  const guestBaseUrl = process.env.NEXT_PUBLIC_GUEST_BASE_URL || 'http://localhost:3001';
  const inviteUrl = guest ? `${guestBaseUrl}/invite/${guest.token}` : '';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Guest' : 'Add Guest'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <FieldGroup>
            <Field>
              <FieldLabel>Title</FieldLabel>
              <Controller
                control={control}
                name="title"
                render={({ field }) => (
                  <>
                    <Select
                      value={isCustomTitle ? CUSTOM_TITLE : field.value}
                      onValueChange={(v) => {
                        if (v === CUSTOM_TITLE) {
                          setIsCustomTitle(true);
                          field.onChange('');
                        } else {
                          setIsCustomTitle(false);
                          field.onChange(v);
                        }
                      }}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PRESET_TITLES.map((t) => (
                          <SelectItem key={t} value={t}>
                            {/* t comes from the fixed PRESET_TITLES literal array, not arbitrary input. */}
                            {/* eslint-disable-next-line security/detect-object-injection */}
                            {TITLE_LABELS[t]}
                          </SelectItem>
                        ))}
                        <SelectItem value={CUSTOM_TITLE}>Custom</SelectItem>
                      </SelectContent>
                    </Select>
                    {isCustomTitle && (
                      <Input
                        className="mt-2"
                        placeholder="Enter custom title"
                        value={field.value}
                        onChange={(e) => field.onChange(e.target.value)}
                      />
                    )}
                  </>
                )}
              />
            </Field>

            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input type="checkbox" {...register('isFamily')} className="size-4" />
              Invite as family (adds &quot;and Family&quot; to the guest&apos;s name)
            </label>

            <div className="grid grid-cols-2 gap-3">
              <Field data-invalid={!!errors.firstName}>
                <FieldLabel htmlFor="firstName">First Name *</FieldLabel>
                <Input id="firstName" aria-invalid={!!errors.firstName} {...register('firstName')} />
                <FieldError {...(errors.firstName ? { errors: [errors.firstName] } : {})} />
              </Field>
              <Field data-invalid={!!errors.lastName}>
                <FieldLabel htmlFor="lastName">Last Name *</FieldLabel>
                <Input id="lastName" aria-invalid={!!errors.lastName} {...register('lastName')} />
                <FieldError {...(errors.lastName ? { errors: [errors.lastName] } : {})} />
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="phone">Phone (for WhatsApp)</FieldLabel>
              <Input id="phone" type="tel" placeholder="+94771234567" {...register('phone')} />
            </Field>

            {rsvpContacts.length === 0 ? (
              <FieldDescription>
                No RSVP contacts configured yet. Add them under Wedding Editor → Venue &amp; RSVP to assign one here.
              </FieldDescription>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Field>
                  <FieldLabel>First RSVP Contact</FieldLabel>
                  <Controller
                    control={control}
                    name="firstRsvpContactId"
                    render={({ field }) => (
                      <Select value={field.value || '__none__'} onValueChange={(v) => field.onChange(v === '__none__' ? '' : v)}>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="__none__">None</SelectItem>
                          {rsvpContacts
                            .filter((c) => c.id !== secondRsvpContactId)
                            .map((c) => (
                              <SelectItem key={c.id} value={c.id}>
                                {c.name}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>
                <Field>
                  <FieldLabel>Second RSVP Contact</FieldLabel>
                  <Controller
                    control={control}
                    name="secondRsvpContactId"
                    render={({ field }) => (
                      <Select value={field.value || '__none__'} onValueChange={(v) => field.onChange(v === '__none__' ? '' : v)}>
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="__none__">None</SelectItem>
                          {rsvpContacts
                            .filter((c) => c.id !== firstRsvpContactId)
                            .map((c) => (
                              <SelectItem key={c.id} value={c.id}>
                                {c.name}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </Field>
              </div>
            )}

            <Field>
              <FieldLabel htmlFor="maxAttendants">Max Attendants</FieldLabel>
              <Input
                id="maxAttendants"
                type="number"
                min={1}
                max={20}
                className="max-w-28"
                {...register('maxAttendants', { valueAsNumber: true })}
              />
            </Field>

            {isEdit && guest && (
              <>
                <div className="border-t pt-4">
                  <div className="mb-2 flex items-baseline justify-between">
                    <FieldLabel>RSVP Status</FieldLabel>
                    {guest.rsvpUpdatedBy && (
                      <span className="text-[11px] text-muted-foreground">
                        Last set by {guest.rsvpUpdatedBy === 'ADMIN' ? 'admin' : 'guest'}
                        {guest.rsvpSubmittedAt ? ` on ${new Date(guest.rsvpSubmittedAt).toLocaleString()}` : ''}
                      </span>
                    )}
                  </div>
                  <div className={rsvpStatus === 'ATTENDING' ? 'grid grid-cols-2 gap-3' : ''}>
                    <Controller
                      control={control}
                      name="rsvpStatus"
                      render={({ field }) => (
                        <Select value={field.value} onValueChange={(v) => field.onChange(v as RsvpStatus)}>
                          <SelectTrigger className="w-full">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="PENDING">Pending</SelectItem>
                            <SelectItem value="ATTENDING">Attending</SelectItem>
                            <SelectItem value="DECLINING">Declining</SelectItem>
                            <SelectItem value="MAYBE">Maybe</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                    {rsvpStatus === 'ATTENDING' && (
                      <Input
                        type="number"
                        min={1}
                        max={maxAttendants}
                        placeholder="Attending count"
                        {...register('attendingCount', { valueAsNumber: true })}
                      />
                    )}
                  </div>
                  <FieldDescription>
                    Overriding this here counts as an admin edit. If the guest opens their invite link and RSVPs again,
                    their answer replaces this.
                  </FieldDescription>
                </div>

                <div className="border-t pt-4">
                  <FieldLabel>Invite Link</FieldLabel>
                  <div className="mt-1.5 mb-2 rounded-lg bg-muted p-2.5 text-[12.5px] break-all text-muted-foreground">
                    {inviteUrl}
                  </div>
                  <p className="mb-2.5 text-[11.5px] leading-normal text-destructive">
                    Regenerating invalidates this link immediately — it will stop working for {guest.firstName}, even if
                    already sent, and you&apos;ll need to resend the new one. Any RSVP already submitted is kept.
                  </p>
                  <Button type="button" variant="secondary" size="sm" onClick={handleRegenerateToken} disabled={regenerateToken.isPending}>
                    <RefreshCw className="size-3.5" />
                    {regenerateToken.isPending ? 'Regenerating…' : 'Regenerate Link'}
                  </Button>
                </div>
              </>
            )}
          </FieldGroup>

          <DialogFooter>
            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Guest'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
