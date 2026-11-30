'use client';

import { useFormContext } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import type { UpsertWeddingInput } from './schema';

export function BasicsTab() {
  const {
    register,
    formState: { errors },
  } = useFormContext<UpsertWeddingInput>();

  return (
    <div className="rounded-xl border bg-card p-5">
      <FieldGroup>
        <div className="grid grid-cols-2 gap-3.5">
          <Field data-invalid={!!errors.brideName}>
            <FieldLabel htmlFor="brideName">Bride&apos;s Name *</FieldLabel>
            <Input id="brideName" placeholder="Hiruni" aria-invalid={!!errors.brideName} {...register('brideName')} />
            <FieldError {...(errors.brideName ? { errors: [errors.brideName] } : {})} />
          </Field>
          <Field data-invalid={!!errors.groomName}>
            <FieldLabel htmlFor="groomName">Groom&apos;s Name *</FieldLabel>
            <Input id="groomName" placeholder="Lakshitha" aria-invalid={!!errors.groomName} {...register('groomName')} />
            <FieldError {...(errors.groomName ? { errors: [errors.groomName] } : {})} />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <Field data-invalid={!!errors.weddingDate}>
            <FieldLabel htmlFor="weddingDate">Wedding Date *</FieldLabel>
            <Input id="weddingDate" type="date" aria-invalid={!!errors.weddingDate} {...register('weddingDate')} />
            <FieldError {...(errors.weddingDate ? { errors: [errors.weddingDate] } : {})} />
          </Field>
          <Field data-invalid={!!errors.weddingSlug}>
            <FieldLabel htmlFor="weddingSlug">URL Slug *</FieldLabel>
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-[13px] text-muted-foreground">/</span>
              <Input
                id="weddingSlug"
                className="pl-5"
                placeholder="hiruni-lakshitha-2025"
                aria-invalid={!!errors.weddingSlug}
                {...register('weddingSlug', {
                  onChange: (e) => {
                    e.target.value = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-');
                  },
                })}
              />
            </div>
            <FieldError {...(errors.weddingSlug ? { errors: [errors.weddingSlug] } : {})} />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <Field>
            <FieldLabel htmlFor="bridePhone">Bride&apos;s Phone</FieldLabel>
            <Input id="bridePhone" type="tel" placeholder="+94771234567" {...register('bridePhone')} />
          </Field>
          <Field>
            <FieldLabel htmlFor="groomPhone">Groom&apos;s Phone</FieldLabel>
            <Input id="groomPhone" type="tel" placeholder="+94771234567" {...register('groomPhone')} />
          </Field>
        </div>

        <Field>
          <FieldLabel htmlFor="loveStory">Love Story (shown on invite page)</FieldLabel>
          <Textarea id="loveStory" rows={5} placeholder="How did you two meet? Share your story…" {...register('loveStory')} />
        </Field>
      </FieldGroup>
    </div>
  );
}
