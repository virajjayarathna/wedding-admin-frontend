import Link from 'next/link';
import { Crown } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { LoginForm } from '@/features/auth/login-form';

export default function SuperAdminLoginPage() {
  return (
    <div className="theme-superadmin flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md animate-fade-in">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-primary shadow-lg">
            <Crown className="size-7 text-primary-foreground" />
          </div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Super Admin</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Platform management portal</p>
        </div>

        <Card>
          <CardContent className="p-8">
            <LoginForm role="SUPER_ADMIN" destination="/superadmin" />
          </CardContent>
        </Card>

        <p className="mt-5 text-center text-sm text-muted-foreground">
          Admin portal?{' '}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}
