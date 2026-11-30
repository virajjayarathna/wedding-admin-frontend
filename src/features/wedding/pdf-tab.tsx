'use client';

import { useState } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { toast } from 'sonner';
import { Upload, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useWedding, useUploadPhoto } from './hooks';
import type { UpsertWeddingInput } from './schema';

const PDF_FONTS = ['Great Vibes', 'Alex Brush', 'Dancing Script', 'Pinyon Script'];
const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function PdfTab() {
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<UpsertWeddingInput>();
  const { data: wedding } = useWedding();
  const uploadPhoto = useUploadPhoto();
  const [localLogo, setLocalLogo] = useState<string | null>(null);
  const [logoBroken, setLogoBroken] = useState(false);

  const logoSrc = !logoBroken ? localLogo || wedding?.pdfLogoUrl : null;

  function handleLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setLogoBroken(false);
    setLocalLogo(URL.createObjectURL(file));
    uploadPhoto.mutate(
      { file, purpose: 'logo' },
      { onError: (error) => toast.error(error.message) }
    );
  }

  return (
    <div className="space-y-5 rounded-xl border bg-card p-5">
      <div>
        <h2 className="m-0 text-base font-semibold">PDF Invitation Settings</h2>
        <p className="mt-1 text-[13px] text-muted-foreground">
          Configure the appearance and details for the downloadable PDF invitation.
        </p>
      </div>

      <Field>
        <FieldLabel>Custom Logo (Optional)</FieldLabel>
        {logoSrc ? (
          <div className="mt-2 flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element -- remote/blob preview URL */}
            <img
              src={logoSrc}
              alt="Logo"
              onError={() => setLogoBroken(true)}
              className="size-20 rounded-lg bg-muted object-contain p-2"
            />
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" disabled={uploadPhoto.isPending} asChild>
                <label className="cursor-pointer">
                  <Upload className="size-3.5" />
                  Replace
                  <input type="file" accept="image/png,image/jpeg,image/svg+xml" className="hidden" onChange={handleLogoChange} />
                </label>
              </Button>
              <Button variant="destructive" size="icon" onClick={() => setLocalLogo(null)}>
                <X className="size-3.5" />
              </Button>
            </div>
          </div>
        ) : (
          <label className="mt-2 inline-block w-fit cursor-pointer">
            <div className="flex size-[120px] flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-input bg-muted text-muted-foreground">
              <Upload className="size-6 opacity-50" />
              <span className="text-xs font-medium">Upload Logo</span>
            </div>
            <input type="file" accept="image/png,image/jpeg,image/svg+xml" className="hidden" onChange={handleLogoChange} />
          </label>
        )}
      </Field>

      <div className="grid grid-cols-2 gap-3.5">
        <Field data-invalid={!!errors.brideFatherName}>
          <FieldLabel htmlFor="brideFatherName">Bride&apos;s Father&apos;s Name</FieldLabel>
          <Input id="brideFatherName" placeholder="Shirantha Dasanayake" {...register('brideFatherName')} />
        </Field>
        <Field>
          <FieldLabel htmlFor="brideFatherPhone">Bride&apos;s Father&apos;s Phone</FieldLabel>
          <Input id="brideFatherPhone" type="tel" placeholder="0773460699" {...register('brideFatherPhone')} />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3.5">
        <Field>
          <FieldLabel htmlFor="groomFatherName">Groom&apos;s Father&apos;s Name</FieldLabel>
          <Input id="groomFatherName" placeholder="J.M Jayarathna" {...register('groomFatherName')} />
        </Field>
        <Field>
          <FieldLabel htmlFor="groomFatherPhone">Groom&apos;s Father&apos;s Phone</FieldLabel>
          <Input id="groomFatherPhone" type="tel" placeholder="0779831707" {...register('groomFatherPhone')} />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3.5">
        <Field>
          <FieldLabel>Font Style (Names)</FieldLabel>
          <Controller
            control={control}
            name="pdfFont"
            render={({ field }) => (
              <Select value={field.value || PDF_FONTS[0]} onValueChange={field.onChange}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PDF_FONTS.map((f) => (
                    <SelectItem key={f} value={f}>
                      {f}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </Field>
        <Field>
          <FieldLabel>Wedding Day</FieldLabel>
          <Controller
            control={control}
            name="pdfWeddingDay"
            render={({ field }) => (
              <Select value={field.value || WEEKDAYS[5]} onValueChange={field.onChange}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {WEEKDAYS.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3.5">
        <Field>
          <FieldLabel htmlFor="pdfCeremonyName">Ceremony Name</FieldLabel>
          <Input id="pdfCeremonyName" placeholder="Poruwa Ceremony" {...register('pdfCeremonyName')} />
        </Field>
        <Field>
          <FieldLabel htmlFor="pdfCeremonyTime">Ceremony Time</FieldLabel>
          <Input id="pdfCeremonyTime" type="time" {...register('pdfCeremonyTime')} />
        </Field>
      </div>

      <div className="grid grid-cols-3 gap-3.5">
        <Field>
          <FieldLabel htmlFor="pdfStartTime">Event Start Time</FieldLabel>
          <Input id="pdfStartTime" type="time" {...register('pdfStartTime')} />
        </Field>
        <Field>
          <FieldLabel htmlFor="pdfEndTime">Event End Time</FieldLabel>
          <Input id="pdfEndTime" type="time" {...register('pdfEndTime')} />
        </Field>
        <Field>
          <FieldLabel htmlFor="rsvpDeadline">RSVP Deadline</FieldLabel>
          <Input id="rsvpDeadline" type="date" {...register('rsvpDeadline')} />
        </Field>
      </div>
    </div>
  );
}
