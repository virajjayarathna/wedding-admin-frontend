'use client';

import { X } from 'lucide-react';
import { useFormContext, useWatch } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { UpsertWeddingInput } from './schema';

const MAX_COLOURS = 8;
const NEW_COLOUR = '#C9A227';

/**
 * Dress code for guests: a short title, an optional note and up to eight
 * colour swatches. Shown on the invitation by templates 3 ("Golden
 * Heirloom"), 4 ("Gilded Pavilion"), 5 ("Crimson Seal"), 6
 * ("Lantern Dusk") and 7 ("Winter Snow Globe"); leave the title blank to hide it.
 */
export function DressCodeCard() {
  const { register, control, setValue, formState } = useFormContext<UpsertWeddingInput>();
  const colours = useWatch({ control, name: 'dressCodeColors' }) ?? [];
  const errors = formState.errors;

  const setColours = (next: string[]) => setValue('dressCodeColors', next, { shouldDirty: true, shouldValidate: true });

  return (
    <div className="rounded-xl border bg-card p-5">
      <div className="mb-3.5">
        <h2 className="m-0 text-[15px] font-semibold">Dress Code</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          What guests should wear. Shown on the Golden Heirloom, Gilded Pavilion, Crimson Seal, Lantern Dusk and Winter Snow Globe templates (Style tab → Templates 3 to 7). Leave the title blank to
          hide it.
        </p>
      </div>

      <div className="grid gap-4">
        <Field data-invalid={Boolean(errors.dressCode)}>
          <FieldLabel htmlFor="dressCode">Title</FieldLabel>
          <Input id="dressCode" maxLength={80} placeholder="e.g. Traditional or formal attire" {...register('dressCode')} />
          {errors.dressCode && <p className="text-xs text-destructive">{errors.dressCode.message}</p>}
        </Field>
        <Field data-invalid={Boolean(errors.dressCodeNote)}>
          <FieldLabel htmlFor="dressCodeNote">Note (optional)</FieldLabel>
          <Textarea
            id="dressCodeNote"
            rows={2}
            maxLength={300}
            placeholder="e.g. We would love to see you in ivory, pearl, champagne or soft gold."
            {...register('dressCodeNote')}
          />
          {errors.dressCodeNote && <p className="text-xs text-destructive">{errors.dressCodeNote.message}</p>}
        </Field>

        <Field data-invalid={Boolean(errors.dressCodeColors)}>
          <FieldLabel>Suggested colours (optional)</FieldLabel>
          <div className="flex flex-wrap items-center gap-2.5">
            {colours.map((colour, index) => (
              <div key={index} className="flex items-center gap-1 rounded-full border bg-background py-1 pr-1 pl-1.5">
                <input
                  type="color"
                  aria-label={`Colour ${index + 1}`}
                  value={colour}
                  onChange={(event) => setColours(colours.map((value, i) => (i === index ? event.target.value.toUpperCase() : value)))}
                  className="size-7 cursor-pointer rounded-full border-0 bg-transparent p-0"
                />
                <span className="font-mono text-[11px] text-muted-foreground">{colour.toUpperCase()}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-6"
                  aria-label={`Remove colour ${index + 1}`}
                  onClick={() => setColours(colours.filter((_, i) => i !== index))}
                >
                  <X className="size-3" />
                </Button>
              </div>
            ))}
            <Button type="button" variant="secondary" size="sm" disabled={colours.length >= MAX_COLOURS} onClick={() => setColours([...colours, NEW_COLOUR])}>
              + Add colour
            </Button>
          </div>
          {colours.length >= MAX_COLOURS && <p className="text-xs text-muted-foreground">Maximum of {MAX_COLOURS} reached</p>}
          {errors.dressCodeColors && <p className="text-xs text-destructive">{errors.dressCodeColors.message ?? 'Check the colours.'}</p>}
        </Field>
      </div>
    </div>
  );
}
