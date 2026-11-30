import { describe, expect, it } from 'vitest';
import { createAdminSchema, subscriptionSchema } from './schema';

describe('createAdminSchema', () => {
  const base = {
    email: 'Couple@Example.com',
    displayName: 'The Smiths',
    temporaryPassword: 'password123',
  };

  it('accepts a minimal valid payload and normalizes the email', () => {
    const result = createAdminSchema.safeParse(base);
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.email).toBe('couple@example.com');
  });

  it('rejects a temporary password shorter than 8 characters', () => {
    const result = createAdminSchema.safeParse({ ...base, temporaryPassword: 'short' });
    expect(result.success).toBe(false);
  });

  it('rejects a subscription end date before the start date', () => {
    const result = createAdminSchema.safeParse({
      ...base,
      subscriptionStart: '2026-06-01',
      subscriptionEnd: '2026-01-01',
    });
    expect(result.success).toBe(false);
  });
});

describe('subscriptionSchema', () => {
  it('rejects an end date before the start date', () => {
    const result = subscriptionSchema.safeParse({
      status: 'ACTIVE',
      subscriptionStart: '2026-06-01',
      subscriptionEnd: '2026-01-01',
    });
    expect(result.success).toBe(false);
  });

  it('accepts a valid range', () => {
    const result = subscriptionSchema.safeParse({
      status: 'ACTIVE',
      subscriptionStart: '2026-01-01',
      subscriptionEnd: '2026-06-01',
    });
    expect(result.success).toBe(true);
  });
});
