import { describe, expect, it } from 'vitest';
import { upsertWeddingSchema } from './schema';
import { todayDateInput } from './dates';

describe('upsertWeddingSchema', () => {
  const base = {
    brideName: 'Hiruni',
    groomName: 'Lakshitha',
    // Relative to today: past dates are rejected, so a fixed date would rot.
    weddingDate: todayDateInput(new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)),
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

  it('rejects a past wedding date with a message that says so', () => {
    const result = upsertWeddingSchema.safeParse({ ...base, weddingDate: '2020-01-01' });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe("Wedding date can't be in the past. Please choose today or a later date.");
  });

  it('accepts today as the wedding date', () => {
    expect(upsertWeddingSchema.safeParse({ ...base, weddingDate: todayDateInput() }).success).toBe(true);
  });

  it('says a blank wedding date is required (not that it is in the past)', () => {
    const result = upsertWeddingSchema.safeParse({ ...base, weddingDate: '' });
    expect(result.error?.issues.map((i) => i.message)).toEqual(['Wedding date is required.']);
  });

  it('accepts blank colours — the editor uses "" for "no custom colour, use the preset"', () => {
    const blank = { primaryColor: '', accentColor: '', bgColor: '', surfaceColor: '', cardColor: '', textColor: '', mutedColor: '' };
    expect(upsertWeddingSchema.safeParse({ ...base, ...blank }).success).toBe(true);
  });

  it('accepts a valid 6-digit hex primaryColor', () => {
    expect(upsertWeddingSchema.safeParse({ ...base, primaryColor: '#C9A227' }).success).toBe(true);
  });

  it('rejects more than 8 rsvpContacts', () => {
    const rsvpContacts = Array.from({ length: 9 }, (_, i) => ({ id: `${i}`, name: `Contact ${i}`, phone: '+94701234567' }));
    expect(upsertWeddingSchema.safeParse({ ...base, rsvpContacts }).success).toBe(false);
  });
});
