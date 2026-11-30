import Link from 'next/link';
import { Heart } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { LoginForm } from '@/features/auth/login-form';

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md animate-fade-in">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-primary shadow-lg">
            <Heart className="size-7 fill-primary-foreground text-primary-foreground" />
          </div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Wedding Portal</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">Sign in to manage your wedding</p>
        </div>

        <Card>
          <CardContent className="p-8">
            <LoginForm role="ADMIN" destination="/dashboard" />
          </CardContent>
        </Card>

        <p className="mt-5 text-center text-sm text-muted-foreground">
          Super Admin?{' '}
          <Link href="/superadmin/login" className="font-medium text-primary hover:underline">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}
