'use client';

import { Suspense, useMemo } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { FormProvider, useForm, type FieldErrors } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Globe, EyeOff, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import type { WeddingDetails } from '@/lib/types';
import { upsertWeddingSchema, type UpsertWeddingInput } from '@/features/wedding/schema';
import { dateInputToIso, isoToDateInput } from '@/features/wedding/dates';
import { firstFormProblem } from '@/features/wedding/form-errors';
import {
  useWedding,
  useUpsertWedding,
  useTogglePublish,
  usePreviewUrl,
  publicInviteUrl,
} from '@/features/wedding/hooks';
import { BasicsTab } from '@/features/wedding/basics-tab';
import { PdfTab } from '@/features/wedding/pdf-tab';
import { MediaTab } from '@/features/wedding/media-tab';
import { VenueRsvpTab } from '@/features/wedding/venue-rsvp-tab';
import { TimelineTab } from '@/features/wedding/timeline-tab';
import { StyleTab } from '@/features/wedding/style-tab';
import { guestDisplayName } from '@/features/wedding/templates';
import { useGuests } from '@/features/guests/hooks';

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
      // null = never picked; shows as the envelope, and lets the guest app's
      // WELCOME_TEMPLATES fallback apply until an admin chooses.
      welcomeTemplate: null,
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
    weddingDate: isoToDateInput(wedding.weddingDate),
    weddingSlug: wedding.weddingSlug,
    loveStory: wedding.loveStory ?? '',
    venueName: wedding.venueName ?? '',
    venueAddress: wedding.venueAddress ?? '',
    venueMapsUrl: wedding.venueMapsUrl ?? '',
    brideFatherName: wedding.brideFatherName ?? '',
    groomFatherName: wedding.groomFatherName ?? '',
    dressCode: wedding.dressCode ?? '',
    dressCodeNote: wedding.dressCodeNote ?? '',
    dressCodeColors: wedding.dressCodeColors ?? [],
    musicUrl: wedding.musicUrl ?? '',
    musicType: wedding.musicType ?? 'SPOTIFY',
    themePreset: wedding.themePreset ?? 'classic-gold',
    welcomeTemplate: wedding.welcomeTemplate ?? null,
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
    customPdfUrl: wedding.customPdfUrl ?? '',
    pdfSource: wedding.pdfSource ?? 'GENERATED',
    pdfFont: wedding.pdfFont ?? 'Great Vibes',
    pdfWeddingDay: wedding.pdfWeddingDay ?? 'Saturday',
    pdfStartTime: wedding.pdfStartTime ?? '15:00',
    pdfEndTime: wedding.pdfEndTime ?? '23:00',
    pdfCeremonyName: wedding.pdfCeremonyName ?? 'The Ceremony',
    pdfCeremonyTime: wedding.pdfCeremonyTime ?? '16:00',
    rsvpDeadline: isoToDateInput(wedding.rsvpDeadline),
    rsvpContacts: wedding.rsvpContacts ?? [],
    sharePreviewUrl: wedding.sharePreviewUrl ?? null,
  };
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
  const previewUrl = usePreviewUrl(!!wedding);

  const methods = useForm<UpsertWeddingInput>({
    resolver: zodResolver(upsertWeddingSchema),
    values: defaultsFor(wedding),
  });

  function onSubmit(values: UpsertWeddingInput) {
    const cleanRsvpContacts = (values.rsvpContacts ?? []).filter((c) => c.name.trim() && c.phone.trim());

    upsertWedding.mutate(
      {
        ...values,
        weddingDate: dateInputToIso(values.weddingDate) ?? values.weddingDate,
        rsvpDeadline: dateInputToIso(values.rsvpDeadline),
        rsvpContacts: cleanRsvpContacts,
        themePreset: values.themePreset || null,
        welcomeTemplate: values.welcomeTemplate ?? null,
        primaryColor: values.primaryColor || null,
        accentColor: values.accentColor || null,
        bgColor: values.bgColor || null,
        surfaceColor: values.surfaceColor || null,
        cardColor: values.cardColor || null,
        textColor: values.textColor || null,
        mutedColor: values.mutedColor || null,
        fontFamily: values.fontFamily || null,
        bodyFont: values.bodyFont || null,
        dressCode: values.dressCode?.trim() || null,
        dressCodeNote: values.dressCodeNote?.trim() || null,
        dressCodeColors: values.dressCodeColors ?? [],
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

  function onInvalid(errors: FieldErrors<UpsertWeddingInput>) {
    const problem = firstFormProblem(errors);
    if (!problem) {
      toast.error('Some fields need attention before saving.');
      return;
    }
    // Jump to the tab holding the field, where its inline error is shown.
    setTab(problem.tab);
    toast.error(problem.message, { description: problem.location });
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

  return (
    <FormProvider {...methods}>
      <div className="animate-fade-in">
        <div className="mb-5 flex items-start justify-between">
          <div>
            <h1 className="font-heading text-2xl font-bold">Wedding Editor</h1>
            <p className="mt-1 text-sm text-muted-foreground">Customize your wedding invitation page</p>
          </div>
          <div className="flex items-center gap-2.5">
            {wedding && previewUrl && (
              <Button variant="ghost" size="sm" asChild>
                <a href={previewUrl} target="_blank" rel="noopener noreferrer">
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
            💡 <strong className="text-foreground">Tip:</strong> <strong className="text-foreground">Preview</strong> opens a private link
            that shows your page even before you publish. It only lasts 2 hours, so don&apos;t share it. To invite guests, go to the{' '}
            <a href="/guests" className="text-primary underline">
              Guests
            </a>{' '}
            tab to generate unique RSVP links.
            <br />
            🔗 Public link:{' '}
            {wedding.isPublished ? (
              <code className="ml-1.5 font-medium text-primary">{publicInviteUrl(wedding.weddingSlug)}</code>
            ) : (
              <span className="ml-1.5">available once you publish</span>
            )}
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
              <StyleTabWithGuests previewUrl={previewUrl} />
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

/**
 * The Style tab's "Preview as" picker lists real guests. Fetched here, where
 * features are composed (features may not import each other), and only while
 * the Style tab is open.
 */
function StyleTabWithGuests({ previewUrl }: { previewUrl: string | null }) {
  const { data } = useGuests({});
  const guests = useMemo(
    () =>
      (data?.guests ?? [])
        .map((g) => ({ id: g.id, name: guestDisplayName(g) }))
        .sort((a, b) => a.name.localeCompare(b.name)),
    [data]
  );
  return <StyleTab previewUrl={previewUrl} guests={guests} />;
}
