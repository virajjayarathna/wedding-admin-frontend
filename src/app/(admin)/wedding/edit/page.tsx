'use client';

import { Suspense } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Globe, EyeOff, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import type { WeddingDetails } from '@/lib/types';
import { upsertWeddingSchema, type UpsertWeddingInput } from '@/features/wedding/schema';
import { useWedding, useUpsertWedding, useTogglePublish } from '@/features/wedding/hooks';
import { BasicsTab } from '@/features/wedding/basics-tab';
import { PdfTab } from '@/features/wedding/pdf-tab';
import { MediaTab } from '@/features/wedding/media-tab';
import { VenueRsvpTab } from '@/features/wedding/venue-rsvp-tab';
import { TimelineTab } from '@/features/wedding/timeline-tab';
import { StyleTab } from '@/features/wedding/style-tab';

type Tab = 'basics' | 'media' | 'venue_rsvp' | 'timeline' | 'style' | 'pdf';
const TAB_VALUES: Tab[] = ['basics', 'media', 'venue_rsvp', 'timeline', 'style', 'pdf'];
const TAB_LABELS: Record<Tab, string> = {
  basics: 'Basics',
  media: 'Photos',
  venue_rsvp: 'Venue & RSVP',
  timeline: 'Timeline',
  style: 'Style',
  pdf: 'PDF Invite',
};

function defaultsFor(wedding: WeddingDetails | null | undefined): UpsertWeddingInput {
  if (!wedding) {
    return {
      brideName: '',
      groomName: '',
      weddingDate: '',
      weddingSlug: '',
      themePreset: 'classic-gold',
      musicType: 'SPOTIFY',
      pdfFont: 'Great Vibes',
      pdfWeddingDay: 'Saturday',
      pdfStartTime: '15:00',
      pdfEndTime: '23:00',
      pdfCeremonyName: 'The Ceremony',
      pdfCeremonyTime: '16:00',
      rsvpContacts: [],
    };
  }
  return {
    brideName: wedding.brideName,
    groomName: wedding.groomName,
    weddingDate: wedding.weddingDate?.substring(0, 10) || '',
    weddingSlug: wedding.weddingSlug,
    loveStory: wedding.loveStory ?? '',
    venueName: wedding.venueName ?? '',
    venueAddress: wedding.venueAddress ?? '',
    venueMapsUrl: wedding.venueMapsUrl ?? '',
    bridePhone: wedding.bridePhone ?? '',
    groomPhone: wedding.groomPhone ?? '',
    brideFatherName: wedding.brideFatherName ?? '',
    brideFatherPhone: wedding.brideFatherPhone ?? '',
    groomFatherName: wedding.groomFatherName ?? '',
    groomFatherPhone: wedding.groomFatherPhone ?? '',
    musicUrl: wedding.musicUrl ?? '',
    musicType: wedding.musicType ?? 'SPOTIFY',
    themePreset: wedding.themePreset ?? 'classic-gold',
    primaryColor: wedding.primaryColor ?? '',
    accentColor: wedding.accentColor ?? '',
    bgColor: wedding.bgColor ?? '',
    surfaceColor: wedding.surfaceColor ?? '',
    cardColor: wedding.cardColor ?? '',
    textColor: wedding.textColor ?? '',
    mutedColor: wedding.mutedColor ?? '',
    fontFamily: (wedding.fontFamily as UpsertWeddingInput['fontFamily']) ?? undefined,
    bodyFont: (wedding.bodyFont as UpsertWeddingInput['bodyFont']) ?? undefined,
    pdfLogoUrl: wedding.pdfLogoUrl ?? '',
    pdfFont: wedding.pdfFont ?? 'Great Vibes',
    pdfWeddingDay: wedding.pdfWeddingDay ?? 'Saturday',
    pdfStartTime: wedding.pdfStartTime ?? '15:00',
    pdfEndTime: wedding.pdfEndTime ?? '23:00',
    pdfCeremonyName: wedding.pdfCeremonyName ?? 'The Ceremony',
    pdfCeremonyTime: wedding.pdfCeremonyTime ?? '16:00',
    rsvpDeadline: wedding.rsvpDeadline?.substring(0, 10) || '',
    rsvpContacts: wedding.rsvpContacts ?? [],
    sharePreviewUrl: wedding.sharePreviewUrl ?? null,
  };
}

function toIsoDateTime(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  return new Date(`${value}T00:00:00`).toISOString();
}

function WeddingEditorContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const tabParam = searchParams.get('tab') as Tab | null;
  const tab: Tab = tabParam && TAB_VALUES.includes(tabParam) ? tabParam : 'basics';

  function setTab(next: Tab) {
    const params = new URLSearchParams(searchParams.toString());
    params.set('tab', next);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }

  const { data: wedding, isPending } = useWedding();
  const upsertWedding = useUpsertWedding();
  const togglePublish = useTogglePublish();

  const methods = useForm<UpsertWeddingInput>({
    resolver: zodResolver(upsertWeddingSchema),
    values: defaultsFor(wedding),
  });

  function onSubmit(values: UpsertWeddingInput) {
    const cleanRsvpContacts = (values.rsvpContacts ?? []).filter((c) => c.name.trim() && c.phone.trim());

    upsertWedding.mutate(
      {
        ...values,
        weddingDate: toIsoDateTime(values.weddingDate) ?? values.weddingDate,
        rsvpDeadline: toIsoDateTime(values.rsvpDeadline),
        rsvpContacts: cleanRsvpContacts,
        themePreset: values.themePreset || null,
        primaryColor: values.primaryColor || null,
        accentColor: values.accentColor || null,
        bgColor: values.bgColor || null,
        surfaceColor: values.surfaceColor || null,
        cardColor: values.cardColor || null,
        textColor: values.textColor || null,
        mutedColor: values.mutedColor || null,
        fontFamily: values.fontFamily || null,
        bodyFont: values.bodyFont || null,
        // Sent explicitly so clearing the link preview image and hitting Save
        // actually clears the column — uploads write it server-side, but a
        // removal only lives in local tab state until this PUT carries null.
        sharePreviewUrl: wedding?.sharePreviewUrl ?? null,
      },
      {
        onSuccess: () => toast.success('Wedding details saved!'),
        onError: (error) => toast.error(error.message),
      }
    );
  }

  function onInvalid() {
    if (methods.formState.errors.brideName || methods.formState.errors.groomName || methods.formState.errors.weddingDate || methods.formState.errors.weddingSlug) {
      setTab('basics');
    }
    toast.error('Please complete all required fields in the Basics tab first.');
  }

  function handlePublishToggle() {
    togglePublish.mutate(undefined, {
      onSuccess: (data) => toast.success(data.isPublished ? 'Wedding page published! 🎉' : 'Wedding page unpublished'),
      onError: (error) => toast.error(error.message),
    });
  }

  if (isPending) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  const guestBaseUrl = process.env.NEXT_PUBLIC_GUEST_BASE_URL || 'http://localhost:3001';

  return (
    <FormProvider {...methods}>
      <div className="animate-fade-in">
        <div className="mb-5 flex items-start justify-between">
          <div>
            <h1 className="font-heading text-2xl font-bold">Wedding Editor</h1>
            <p className="mt-1 text-sm text-muted-foreground">Customize your wedding invitation page</p>
          </div>
          <div className="flex items-center gap-2.5">
            {wedding && (
              <Button variant="ghost" size="sm" asChild>
                <a href={`${guestBaseUrl}/invite/${wedding.weddingSlug}`} target="_blank" rel="noopener noreferrer">
                  Preview →
                </a>
              </Button>
            )}
            {wedding && (
              <Button
                size="sm"
                variant={wedding.isPublished ? 'secondary' : 'default'}
                onClick={handlePublishToggle}
                disabled={togglePublish.isPending}
              >
                {wedding.isPublished ? (
                  <>
                    <EyeOff className="size-3.5" /> Unpublish
                  </>
                ) : (
                  <>
                    <Globe className="size-3.5" /> Publish
                  </>
                )}
              </Button>
            )}
            {wedding?.isPublished && (
              <span className="flex items-center gap-1 text-xs text-success">
                <CheckCircle className="size-3.5" /> Live
              </span>
            )}
          </div>
        </div>

        {wedding?.weddingSlug && (
          <div className="mb-5 rounded-lg border bg-card p-3.5 text-[13px] leading-relaxed text-muted-foreground">
            💡 <strong className="text-foreground">Tip:</strong> This is your <strong className="text-foreground">preview link</strong>. To
            invite guests, go to the{' '}
            <a href="/guests" className="text-primary underline">
              Guests
            </a>{' '}
            tab to generate unique RSVP links.
            <br />
            🔗 Preview link:{' '}
            <code className="ml-1.5 font-medium text-primary">
              {guestBaseUrl}/invite/{wedding.weddingSlug}
            </code>
          </div>
        )}

        <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)} className="gap-5">
          <TabsList className="w-full">
            {TAB_VALUES.map((t) => (
              <TabsTrigger key={t} value={t} className="flex-1">
                {/* t comes from the fixed TAB_VALUES literal array, not arbitrary input. */}
                {/* eslint-disable-next-line security/detect-object-injection */}
                {TAB_LABELS[t]}
              </TabsTrigger>
            ))}
          </TabsList>

          <form onSubmit={methods.handleSubmit(onSubmit, onInvalid)}>
            <TabsContent value="basics">
              <BasicsTab />
            </TabsContent>
            <TabsContent value="media">
              <MediaTab />
            </TabsContent>
            <TabsContent value="venue_rsvp">
              <VenueRsvpTab />
            </TabsContent>
            <TabsContent value="timeline">
              <TimelineTab />
            </TabsContent>
            <TabsContent value="style">
              <StyleTab />
            </TabsContent>
            <TabsContent value="pdf">
              <PdfTab />
            </TabsContent>

            {tab !== 'timeline' && (
              <Button type="submit" size="lg" disabled={upsertWedding.isPending} className="mt-5">
                {upsertWedding.isPending ? 'Saving…' : 'Save Changes'}
              </Button>
            )}
          </form>
        </Tabs>
      </div>
    </FormProvider>
  );
}

export default function WeddingEditorPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <WeddingEditorContent />
    </Suspense>
  );
}
