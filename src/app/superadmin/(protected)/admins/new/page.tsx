'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PhoneInput } from '@/components/phone-input';
import { CEREMONY_TYPE_LABELS, type CeremonyType } from '@/lib/types';
import { createAdminSchema, type CreateAdminInput } from '@/features/admins/schema';
import { useCreateAdmin } from '@/features/admins/hooks';

const CEREMONY_OPTIONS: CeremonyType[] = ['WEDDING', 'HOME_COMING'];

function toIsoDate(value: string | undefined): string | undefined {
  return value ? new Date(`${value}T00:00:00.000Z`).toISOString() : undefined;
}

export default function NewAdminPage() {
  const router = useRouter();
  const createAdmin = useCreateAdmin();
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateAdminInput>({
    resolver: zodResolver(createAdminSchema),
    defaultValues: { ceremonyType: 'WEDDING', phone: '' },
  });

  function onSubmit(values: CreateAdminInput) {
    createAdmin.mutate(
      {
        ...values,
        phone: values.phone || undefined,
        subscriptionStart: toIsoDate(values.subscriptionStart),
        subscriptionEnd: toIsoDate(values.subscriptionEnd),
      },
      {
        onSuccess: () => {
          toast.success('Admin account created!');
          router.push('/superadmin/admins');
        },
        onError: (error) => toast.error(error.message),
      }
    );
  }

  return (
    <div className="animate-fade-in max-w-xl">
      <div className="mb-6">
        <Button variant="ghost" size="sm" className="mb-3 -ml-2" asChild>
          <Link href="/superadmin/admins">
            <ArrowLeft className="size-4" />
            Back to Admins
          </Link>
        </Button>
        <h1 className="font-heading text-2xl font-bold">Create New Admin</h1>
        <p className="mt-1 text-sm text-muted-foreground">Provision a new wedding couple account</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <Card>
          <CardHeader>
            <CardTitle className="text-primary">Account Details</CardTitle>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <Field data-invalid={!!errors.displayName}>
                <FieldLabel htmlFor="displayName">Display Name *</FieldLabel>
                <Input id="displayName" aria-invalid={!!errors.displayName} {...register('displayName')} />
                <FieldError {...(errors.displayName ? { errors: [errors.displayName] } : {})} />
              </Field>

              <Field data-invalid={!!errors.email}>
                <FieldLabel htmlFor="email">Email Address *</FieldLabel>
                <Input id="email" type="email" aria-invalid={!!errors.email} {...register('email')} />
                <FieldError {...(errors.email ? { errors: [errors.email] } : {})} />
              </Field>

              <Field data-invalid={!!errors.phone}>
                <FieldLabel>Phone Number</FieldLabel>
                <Controller
                  control={control}
                  name="phone"
                  render={({ field }) => (
                    <PhoneInput value={field.value ?? ''} onChange={field.onChange} aria-invalid={!!errors.phone} />
                  )}
                />
                <FieldError {...(errors.phone ? { errors: [errors.phone] } : {})} />
              </Field>

              <Field data-invalid={!!errors.temporaryPassword}>
                <FieldLabel htmlFor="temporaryPassword">Temporary Password * (min. 8 characters)</FieldLabel>
                <Input id="temporaryPassword" aria-invalid={!!errors.temporaryPassword} {...register('temporaryPassword')} />
                <FieldError {...(errors.temporaryPassword ? { errors: [errors.temporaryPassword] } : {})} />
              </Field>

              <Field>
                <FieldLabel>Ceremony Type *</FieldLabel>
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
              </Field>
            </FieldGroup>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-primary">Subscription</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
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
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button type="submit" size="lg" disabled={createAdmin.isPending}>
            {createAdmin.isPending ? 'Creating…' : 'Create Admin Account'}
          </Button>
          <Button type="button" variant="secondary" size="lg" asChild>
            <Link href="/superadmin/admins">Cancel</Link>
          </Button>
        </div>
      </form>
    </div>
  );
}
