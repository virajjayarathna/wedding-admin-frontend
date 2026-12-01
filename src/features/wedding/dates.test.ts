import { describe, expect, it } from 'vitest';
import { dateInputToIso, isoToDateInput, todayDateInput } from './dates';

describe('wedding dates', () => {
  it('round-trips a picked date unchanged (no one-day drift per save)', () => {
    let value = '2027-03-14';
    for (let save = 0; save < 3; save++) value = isoToDateInput(dateInputToIso(value));
    expect(value).toBe('2027-03-14');
  });

  it('reads blank or invalid stored dates as empty', () => {
    expect(isoToDateInput(null)).toBe('');
    expect(isoToDateInput('nope')).toBe('');
    expect(dateInputToIso('')).toBeUndefined();
  });

  it('formats today as yyyy-mm-dd in local time', () => {
    expect(todayDateInput(new Date(2027, 0, 5, 23, 59))).toBe('2027-01-05');
  });
});
