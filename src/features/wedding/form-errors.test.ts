import { describe, expect, it } from 'vitest';
import type { FieldErrors } from 'react-hook-form';
import { firstFormProblem } from './form-errors';
import type { UpsertWeddingInput } from './schema';

describe('firstFormProblem', () => {
  it('names the field, its tab and the exact problem', () => {
    const errors = {
      weddingDate: { type: 'custom', message: "Wedding date can't be in the past. Please choose today or a later date." },
    } as FieldErrors<UpsertWeddingInput>;
    expect(firstFormProblem(errors)).toEqual({
      tab: 'basics',
      message: "Wedding date can't be in the past. Please choose today or a later date.",
      location: 'Basics tab → Wedding Date',
    });
  });

  it('reports fields in tab order, not error order', () => {
    const errors = {
      primaryColor: { type: 'invalid_format', message: 'Must be a 6-digit hex colour, e.g. #C9A227' },
      brideName: { type: 'too_small', message: "Bride's name is required." },
    } as FieldErrors<UpsertWeddingInput>;
    expect(firstFormProblem(errors)?.location).toBe("Basics tab → Bride's Name");
  });

  it('finds the message inside array fields', () => {
    const errors = {
      rsvpContacts: [{ phone: { type: 'too_small', message: 'Phone is required.' } }],
    } as unknown as FieldErrors<UpsertWeddingInput>;
    expect(firstFormProblem(errors)).toMatchObject({ tab: 'venue_rsvp', message: 'Phone is required.' });
  });

  it('returns null when nothing failed', () => {
    expect(firstFormProblem({})).toBeNull();
  });
});
