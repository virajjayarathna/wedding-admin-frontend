import { describe, expect, it } from 'vitest';
import { guestFormSchema } from './schema';

describe('guestFormSchema', () => {
  const base = { title: 'MR', isFamily: false, firstName: 'Jane', lastName: 'Doe', maxAttendants: 2 };

  it('accepts a minimal valid guest', () => {
    expect(guestFormSchema.safeParse(base).success).toBe(true);
  });

  it('rejects a missing first name', () => {
    expect(guestFormSchema.safeParse({ ...base, firstName: '' }).success).toBe(false);
  });

  it('rejects maxAttendants outside 1-20', () => {
    expect(guestFormSchema.safeParse({ ...base, maxAttendants: 0 }).success).toBe(false);
    expect(guestFormSchema.safeParse({ ...base, maxAttendants: 21 }).success).toBe(false);
  });

  it('accepts an rsvpStatus/attendingCount override', () => {
    const result = guestFormSchema.safeParse({ ...base, rsvpStatus: 'ATTENDING', attendingCount: 2 });
    expect(result.success).toBe(true);
  });
});
