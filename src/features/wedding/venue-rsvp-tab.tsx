'use client';

import { useFieldArray, useFormContext } from 'react-hook-form';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Field, FieldLabel } from '@/components/ui/field';
import type { UpsertWeddingInput } from './schema';

const MAX_RSVP_CONTACTS = 8;

function makeContactId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `rc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function VenueRsvpTab() {
  const { register, control } = useFormContext<UpsertWeddingInput>();
  const { fields, append, remove } = useFieldArray({ control, name: 'rsvpContacts' });

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-xl border bg-card p-5">
        <div className="grid gap-4">
          <Field>
            <FieldLabel htmlFor="venueName">Venue Name</FieldLabel>
            <Input id="venueName" placeholder="The Grand Ballroom" {...register('venueName')} />
          </Field>
          <Field>
            <FieldLabel htmlFor="venueAddress">Venue Address</FieldLabel>
            <Textarea id="venueAddress" rows={3} placeholder="123 Main Street, Colombo 03, Sri Lanka" {...register('venueAddress')} />
          </Field>
          <Field>
            <FieldLabel htmlFor="venueMapsUrl">Google Maps Link</FieldLabel>
            <Input id="venueMapsUrl" type="url" placeholder="https://maps.google.com/…" {...register('venueMapsUrl')} />
          </Field>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-5">
        <div className="mb-3.5">
          <h2 className="m-0 text-[15px] font-semibold">RSVP Contacts</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Add the people guests can reach out to about their RSVP (up to {MAX_RSVP_CONTACTS}). On the Guests page you
            can assign up to two of these to each guest.
          </p>
        </div>

        {fields.length === 0 ? (
          <div className="rounded-lg border border-dashed p-5 text-center">
            <p className="text-[13px] text-muted-foreground">No RSVP contacts added yet.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {fields.map((field, idx) => (
              <div key={field.id} className="grid grid-cols-[1fr_1fr_auto] items-end gap-2.5">
                <Field>
                  {idx === 0 && <FieldLabel>Name</FieldLabel>}
                  <Input placeholder="e.g. Hiruni Dasanayake" {...register(`rsvpContacts.${idx}.name` as const)} />
                </Field>
                <Field>
                  {idx === 0 && <FieldLabel>Contact Number</FieldLabel>}
                  <Input type="tel" placeholder="+94771234567" {...register(`rsvpContacts.${idx}.phone` as const)} />
                </Field>
                <Button type="button" variant="destructive" size="icon" title="Remove contact" onClick={() => remove(idx)}>
                  <X className="size-3.5" />
                </Button>
              </div>
            ))}
          </div>
        )}

        <div className="mt-3.5">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={fields.length >= MAX_RSVP_CONTACTS}
            onClick={() => append({ id: makeContactId(), name: '', phone: '' })}
          >
            + Add Contact
          </Button>
          {fields.length >= MAX_RSVP_CONTACTS && (
            <span className="ml-2.5 text-xs text-muted-foreground">Maximum of {MAX_RSVP_CONTACTS} reached</span>
          )}
        </div>
      </div>
    </div>
  );
}
