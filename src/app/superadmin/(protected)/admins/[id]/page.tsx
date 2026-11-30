'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Trash2, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldGroup, FieldLabel, FieldDescription } from '@/components/ui/field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { PhoneInput } from '@/components/phone-input';
import { Skeleton } from '@/components/ui/skeleton';
import { CEREMONY_TYPE_LABELS, type AdminStatus, type CeremonyType } from '@/lib/types';
import { resetPasswordSchema } from '@/features/admins/schema';
import { useAdmin, useDeleteAdmin, useResetAdminPassword, useUpdateAdmin, useUpdateSubscription } from '@/features/admins/hooks';

const STATUS_OPTIONS: AdminStatus[] = ['PENDING', 'TRIAL', 'ACTIVE', 'SUSPENDED', 'EXPIRED'];
const CEREMONY_OPTIONS: CeremonyType[] = ['WEDDING', 'HOME_COMING'];

const detailFormSchema = z
  .object({
    displayName: z.string().min(2, 'Display name must be at least 2 characters.'),
    email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
    phone: z.string().optional(),
    ceremonyType: z.enum(['WEDDING', 'HOME_COMING']),
    status: z.enum(['PENDING', 'TRIAL', 'ACTIVE', 'SUSPENDED', 'EXPIRED']),
    subscriptionStart: z.string().optional(),
    subscriptionEnd: z.string().optional(),
  })
  .refine((v) => !v.subscriptionStart || !v.subscriptionEnd || v.subscriptionEnd >= v.subscriptionStart, {
    message: 'End date cannot be before the start date.',
    path: ['subscriptionEnd'],
  });

type DetailFormValues = z.infer<typeof detailFormSchema>;

function toIsoDate(value: string | undefined): string | null {
  return value ? new Date(`${value}T00:00:00.000Z`).toISOString() : null;
}

export default function AdminDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: admin, isPending } = useAdmin(id);
  const updateAdmin = useUpdateAdmin(id);
  const updateSubscription = useUpdateSubscription(id);
  const deleteAdmin = useDeleteAdmin();
  const resetPassword = useResetAdminPassword(id);
  const [newPassword, setNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DetailFormValues>({ resolver: zodResolver(detailFormSchema) });

  useEffect(() => {
    if (!admin) return;
    reset({
      displayName: admin.displayName,
      email: admin.email,
      phone: admin.phone ?? '',
      ceremonyType: admin.ceremonyType,
      status: admin.status,
      subscriptionStart: admin.subscriptionStart ? admin.subscriptionStart.substring(0, 10) : '',
      subscriptionEnd: admin.subscriptionEnd ? admin.subscriptionEnd.substring(0, 10) : '',
    });
  }, [admin, reset]);

  async function onSubmit(values: DetailFormValues) {
    try {
      await updateAdmin.mutateAsync({
        displayName: values.displayName,
        email: values.email,
        phone: values.phone || undefined,
        ceremonyType: values.ceremonyType,
      });
      await updateSubscription.mutateAsync({
        status: values.status,
        subscriptionStart: toIsoDate(values.subscriptionStart),
        subscriptionEnd: toIsoDate(values.subscriptionEnd),
      });
      toast.success('Admin updated successfully');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Something went wrong.');
    }
  }

  function handleDelete() {
    deleteAdmin.mutate(id, {
      onSuccess: () => {
        toast.success('Admin deleted');
        router.push('/superadmin/admins');
      },
      onError: (error) => toast.error(error.message),
    });
  }

  function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    const parsed = resetPasswordSchema.safeParse({ newPassword });
    if (!parsed.success) {
      setPasswordError(parsed.error.issues[0]?.message ?? 'Invalid password.');
      return;
    }
    setPasswordError(null);
    resetPassword.mutate(parsed.data, {
      onSuccess: () => {
        toast.success('Password reset successfully');
        setNewPassword('');
      },
      onError: (error) => toast.error(error.message),
    });
  }

  const saving = updateAdmin.isPending || updateSubscription.isPending;

  if (isPending) {
    return (
      <div className="max-w-2xl space-y-5">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!admin) {
    return <p className="p-10 text-center text-muted-foreground">Admin not found</p>;
  }

  return (
    <div className="animate-fade-in max-w-2xl">
      <Button variant="ghost" size="sm" className="mb-3 -ml-2" asChild>
        <Link href="/superadmin/admins">
          <ArrowLeft className="size-4" />
          Back
        </Link>
      </Button>

      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold">{admin.displayName}</h1>
          <p className="mt-1 text-sm text-muted-foreground">Member since {format(new Date(admin.createdAt), 'MMMM d, yyyy')}</p>
        </div>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" size="sm" disabled={deleteAdmin.isPending}>
              <Trash2 className="size-3.5" />
              {deleteAdmin.isPending ? 'Deleting…' : 'Delete'}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete {admin.displayName}?</AlertDialogTitle>
              <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <Card>
          <CardHeader>
            <CardTitle className="text-primary">Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <Field data-invalid={!!errors.displayName}>
                <FieldLabel htmlFor="displayName">Display Name</FieldLabel>
                <Input id="displayName" aria-invalid={!!errors.displayName} {...register('displayName')} />
                <FieldError {...(errors.displayName ? { errors: [errors.displayName] } : {})} />
              </Field>
              <Field data-invalid={!!errors.email}>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input id="email" type="email" aria-invalid={!!errors.email} {...register('email')} />
                <FieldError {...(errors.email ? { errors: [errors.email] } : {})} />
              </Field>
              <Field data-invalid={!!errors.phone}>
                <FieldLabel>Phone</FieldLabel>
                <Controller
                  control={control}
                  name="phone"
                  render={({ field }) => (
                    <PhoneInput value={field.value ?? ''} onChange={field.onChange} aria-invalid={!!errors.phone} />
                  )}
                />
                <FieldError {...(errors.phone ? { errors: [errors.phone] } : {})} />
              </Field>
              <Field>
                <FieldLabel>Ceremony Type</FieldLabel>
                <Controller
                  control={control}
                  name="ceremonyType"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CEREMONY_OPTIONS.map((c) => (
                          <SelectItem key={c} value={c}>
                            {/* c is the typed CeremonyType enum, not arbitrary input. */}
                            {/* eslint-disable-next-line security/detect-object-injection */}
                            {CEREMONY_TYPE_LABELS[c]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldDescription>
                  Changing this re-renders the couple&apos;s invitation and PDF straight away — home-coming reads groom
                  first.
                </FieldDescription>
              </Field>
            </FieldGroup>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-primary">Subscription</CardTitle>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <Field>
                <FieldLabel>Status</FieldLabel>
                <Controller
                  control={control}
                  name="status"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUS_OPTIONS.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field>
                  <FieldLabel htmlFor="subscriptionStart">Start Date</FieldLabel>
                  <Input id="subscriptionStart" type="date" {...register('subscriptionStart')} />
                </Field>
                <Field data-invalid={!!errors.subscriptionEnd}>
                  <FieldLabel htmlFor="subscriptionEnd">End Date</FieldLabel>
                  <Input id="subscriptionEnd" type="date" aria-invalid={!!errors.subscriptionEnd} {...register('subscriptionEnd')} />
                  <FieldError {...(errors.subscriptionEnd ? { errors: [errors.subscriptionEnd] } : {})} />
                </Field>
              </div>
            </FieldGroup>
          </CardContent>
        </Card>

        {admin.wedding && (
          <Card>
            <CardHeader>
              <CardTitle className="text-primary">Wedding Info</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3 text-[13px] text-muted-foreground">
              <div>
                <span className="text-muted-foreground/60">Couple: </span>
                {admin.wedding.brideName} &amp; {admin.wedding.groomName}
              </div>
              <div>
                <span className="text-muted-foreground/60">Slug: </span>/{admin.wedding.weddingSlug}
              </div>
              <div>
                <span className="text-muted-foreground/60">Date: </span>
                {format(new Date(admin.wedding.weddingDate), 'MMM d, yyyy')}
              </div>
              <div>
                <span className="text-muted-foreground/60">Published: </span>
                {admin.wedding.isPublished ? 'Yes' : 'No'}
              </div>
            </CardContent>
          </Card>
        )}

        <Button type="submit" disabled={saving}>
          {saving ? 'Saving…' : 'Save Changes'}
        </Button>
      </form>

      <Card className="mt-5">
        <CardHeader>
          <CardTitle className="text-primary">Reset Password</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleResetPassword} className="flex gap-3">
            <div className="flex-1">
              <Input
                type="text"
                placeholder="New password (min. 8 chars)"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  setPasswordError(null);
                }}
                aria-invalid={!!passwordError}
              />
              {passwordError && <p className="mt-1.5 text-sm text-destructive">{passwordError}</p>}
            </div>
            <Button type="submit" variant="secondary" disabled={resetPassword.isPending}>
              <RotateCcw className="size-3.5" />
              {resetPassword.isPending ? '…' : 'Reset'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
