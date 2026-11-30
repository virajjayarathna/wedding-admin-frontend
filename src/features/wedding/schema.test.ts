import { describe, expect, it } from 'vitest';
import { upsertWeddingSchema } from './schema';

describe('upsertWeddingSchema', () => {
  const base = {
    brideName: 'Hiruni',
    groomName: 'Lakshitha',
    weddingDate: '2026-12-01',
    weddingSlug: 'hiruni-lakshitha-2026',
  };

  it('accepts a minimal valid payload', () => {
    expect(upsertWeddingSchema.safeParse(base).success).toBe(true);
  });

  it('rejects a slug with uppercase or spaces', () => {
    expect(upsertWeddingSchema.safeParse({ ...base, weddingSlug: 'Hiruni Lakshitha' }).success).toBe(false);
  });

  it('rejects a non-hex primaryColor', () => {
    expect(upsertWeddingSchema.safeParse({ ...base, primaryColor: 'gold' }).success).toBe(false);
  });

  it('accepts a valid 6-digit hex primaryColor', () => {
    expect(upsertWeddingSchema.safeParse({ ...base, primaryColor: '#C9A227' }).success).toBe(true);
  });

  it('rejects more than 8 rsvpContacts', () => {
    const rsvpContacts = Array.from({ length: 9 }, (_, i) => ({ id: `${i}`, name: `Contact ${i}`, phone: '+94701234567' }));
    expect(upsertWeddingSchema.safeParse({ ...base, rsvpContacts }).success).toBe(false);
  });
});
