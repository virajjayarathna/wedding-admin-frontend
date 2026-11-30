'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { useLogin } from './use-login';
import { loginFormSchema, type LoginFormValues } from './schema';

interface LoginFormProps {
  role: 'ADMIN' | 'SUPER_ADMIN';
  destination: string;
}

export function LoginForm({ role, destination }: LoginFormProps) {
  const router = useRouter();
  const login = useLogin();
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginFormSchema) });

  function onSubmit(values: LoginFormValues) {
    login.mutate(
      { ...values, role },
      {
        onSuccess: (user) => {
          toast.success(
            role === 'ADMIN' ? `Welcome back, ${user.displayName ?? 'there'}!` : 'Welcome back, Super Admin!'
          );
          router.push(destination);
        },
      }
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <Field data-invalid={!!errors.email}>
          <FieldLabel htmlFor="email">Email address</FieldLabel>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              className="pl-8"
              aria-invalid={!!errors.email}
              {...register('email')}
            />
          </div>
          <FieldError {...(errors.email ? { errors: [errors.email] } : {})} />
        </Field>

        <Field data-invalid={!!errors.password}>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              className="px-8"
              aria-invalid={!!errors.password}
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          <FieldError {...(errors.password ? { errors: [errors.password] } : {})} />
        </Field>

        {login.isError && (
          <Alert variant="destructive">
            <AlertDescription>{login.error.message}</AlertDescription>
          </Alert>
        )}

        <Button type="submit" size="lg" disabled={login.isPending} className="w-full">
          {login.isPending ? 'Signing in…' : 'Sign In'}
        </Button>
      </FieldGroup>
    </form>
  );
}
