'use client';

import { useState } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { toast } from 'sonner';
import { Check, ExternalLink, FileText, Sparkles, Upload, X } from 'lucide-react';
import { cn } from 'cn';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useWedding, useUploadPhoto, useDeleteCustomPdf } from './hooks';
import type { UpsertWeddingInput } from './schema';

const PDF_FONTS = ['Great Vibes', 'Alex Brush', 'Dancing Script', 'Pinyon Script'];
const MAX_PDF_BYTES = 15 * 1024 * 1024;
const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function PdfTab() {
  const {
    control,
    register,
    setValue,
    watch,
    formState: { errors },
  } = useFormContext<UpsertWeddingInput>();
  const { data: wedding } = useWedding();
  const uploadPhoto = useUploadPhoto();
  const uploadPdf = useUploadPhoto();
  const deletePdf = useDeleteCustomPdf();
  const [pdfName, setPdfName] = useState<string | null>(null);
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

  const customPdfUrl = wedding?.customPdfUrl || null;
  const pdfSource = watch('pdfSource') ?? 'GENERATED';

  function handlePdfChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      toast.error('Please choose a PDF file.');
      return;
    }
    if (file.size > MAX_PDF_BYTES) {
      toast.error('That PDF is over 15 MB. Please compress it and try again.');
      return;
    }
    uploadPdf.mutate(
      { file, purpose: 'pdf' },
      {
        onSuccess: () => {
          setPdfName(file.name);
          // The server switches to the uploaded PDF on upload; keep the form in step so Save doesn't undo it.
          setValue('pdfSource', 'CUSTOM');
          toast.success('PDF uploaded. Guests will now download this file.');
        },
        onError: (error) => toast.error(error.message),
      }
    );
  }

  function handlePdfRemove() {
    deletePdf.mutate(undefined, {
      onSuccess: () => {
        setPdfName(null);
        setValue('customPdfUrl', '');
        setValue('pdfSource', 'GENERATED');
        toast.success('Custom PDF removed. Guests will get the app-generated card.');
      },
      onError: (error) => toast.error(error.message),
    });
  }

  const sourceOptions = [
    {
      value: 'GENERATED' as const,
      title: 'App-generated card',
      description: 'Built from your wedding details below, personalised with each guest\u2019s name.',
      icon: Sparkles,
      disabled: false,
    },
    {
      value: 'CUSTOM' as const,
      title: 'My own PDF',
      description: customPdfUrl ? 'The same file is sent to every guest.' : 'Upload a PDF above to use this option.',
      icon: FileText,
      disabled: !customPdfUrl,
    },
  ];

  return (
    <div className="space-y-5 rounded-xl border bg-card p-5">
      <div>
        <h2 className="m-0 text-base font-semibold">PDF Invitation Settings</h2>
        <p className="mt-1 text-[13px] text-muted-foreground">
          Configure the appearance and details for the downloadable PDF invitation.
        </p>
      </div>

      <Field>
        <FieldLabel>Custom Invitation PDF (Optional)</FieldLabel>
        <p className="text-xs text-muted-foreground">
          Already have a designed invitation? Upload it and guests will download it instead of the generated card. Max 15 MB.
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-3 rounded-lg border border-dashed border-input bg-muted p-3">
          <FileText className="size-8 shrink-0 text-muted-foreground" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="m-0 truncate text-sm font-medium">
              {customPdfUrl ? (pdfName ?? 'Custom invitation PDF') : 'No PDF uploaded'}
            </p>
            {customPdfUrl && (
              <a
                href={customPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
              >
                View uploaded PDF <ExternalLink className="size-3" />
              </a>
            )}
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" disabled={uploadPdf.isPending || deletePdf.isPending} asChild>
              <label className="cursor-pointer">
                <Upload className="size-3.5" />
                {uploadPdf.isPending ? 'Uploading…' : customPdfUrl ? 'Replace' : 'Upload PDF'}
                <input type="file" accept="application/pdf,.pdf" className="hidden" onChange={handlePdfChange} />
              </label>
            </Button>
            {customPdfUrl && (
              <Button
                variant="destructive"
                size="icon"
                aria-label="Remove custom PDF"
                disabled={uploadPdf.isPending || deletePdf.isPending}
                onClick={handlePdfRemove}
              >
                <X className="size-3.5" />
              </Button>
            )}
          </div>
        </div>
      </Field>

      <Field>
        <FieldLabel>PDF guests download from the website</FieldLabel>
        <div role="radiogroup" aria-label="PDF guests download" className="mt-2 grid gap-3 sm:grid-cols-2">
          {sourceOptions.map(({ value, title, description, icon: Icon, disabled }) => {
            const selected = pdfSource === value;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={disabled}
                onClick={() => setValue('pdfSource', value, { shouldDirty: true })}
                className={cn(
                  'flex items-start gap-3 rounded-lg border p-3 text-left transition-colors',
                  selected ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'border-input hover:bg-muted',
                  disabled && 'cursor-not-allowed opacity-50 hover:bg-transparent'
                )}
              >
                <Icon className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium">{title}</span>
                  <span className="block text-xs text-muted-foreground">{description}</span>
                </span>
                {selected && <Check className="size-4 shrink-0 text-primary" aria-hidden />}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">Click Save Changes to apply your choice.</p>
      </Field>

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
          <Input id="brideFatherName" {...register('brideFatherName')} />
        </Field>
        <Field>
          <FieldLabel htmlFor="groomFatherName">Groom&apos;s Father&apos;s Name</FieldLabel>
          <Input id="groomFatherName" {...register('groomFatherName')} />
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
