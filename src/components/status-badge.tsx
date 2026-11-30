import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { AdminStatus, RsvpStatus } from '@/lib/types';

const ADMIN_STATUS_STYLES: Record<AdminStatus, string> = {
  ACTIVE: 'bg-success/15 text-success',
  TRIAL: 'bg-warning/15 text-warning',
  PENDING: 'bg-muted text-muted-foreground',
  EXPIRED: 'bg-destructive/15 text-destructive',
  SUSPENDED: 'bg-info/15 text-info',
};

export function AdminStatusBadge({ status }: { status: AdminStatus }) {
  // status is the typed AdminStatus union, not arbitrary input.
  // eslint-disable-next-line security/detect-object-injection
  const style = ADMIN_STATUS_STYLES[status];
  return (
    <Badge variant="outline" className={cn('border-transparent', style)}>
      {status}
    </Badge>
  );
}

const RSVP_STATUS_STYLES: Record<RsvpStatus, string> = {
  ATTENDING: 'bg-success/15 text-success',
  DECLINING: 'bg-destructive/15 text-destructive',
  MAYBE: 'bg-warning/15 text-warning',
  PENDING: 'bg-muted text-muted-foreground',
};

const RSVP_STATUS_LABELS: Record<RsvpStatus, string> = {
  ATTENDING: 'Attending',
  DECLINING: 'Declining',
  MAYBE: 'Maybe',
  PENDING: 'Pending',
};

export function RsvpStatusBadge({ status }: { status: RsvpStatus }) {
  // status is the typed RsvpStatus union, not arbitrary input.
  // eslint-disable-next-line security/detect-object-injection
  const style = RSVP_STATUS_STYLES[status];
  // eslint-disable-next-line security/detect-object-injection
  const label = RSVP_STATUS_LABELS[status];
  return (
    <Badge variant="outline" className={cn('border-transparent', style)}>
      {label}
    </Badge>
  );
}
