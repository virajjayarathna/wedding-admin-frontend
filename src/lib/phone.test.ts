import { describe, expect, it } from 'vitest';
import { parseE164, toE164, validateNationalNumber, findCountryByIso2 } from './phone';

describe('phone E.164 helpers', () => {
  it('round-trips a Sri Lankan number through toE164 and parseE164', () => {
    const lk = findCountryByIso2('LK')!;
    const e164 = toE164(lk, '701234567');
    expect(e164).toBe('+94701234567');
    expect(parseE164(e164)).toEqual({ iso2: 'LK', national: '701234567' });
  });

  it('parseE164 falls back to the default country for empty/invalid input', () => {
    expect(parseE164(null)).toEqual({ iso2: 'LK', national: '' });
    expect(parseE164('not-a-phone')).toEqual({ iso2: 'LK', national: '' });
  });

  it('rejects a national number with a leading zero', () => {
    const lk = findCountryByIso2('LK')!;
    const result = validateNationalNumber('0701234567', lk);
    expect(result.valid).toBe(false);
  });

  it('rejects a national number with the wrong digit count', () => {
    const lk = findCountryByIso2('LK')!;
    expect(validateNationalNumber('12345', lk).valid).toBe(false);
  });

  it('accepts a valid national number', () => {
    const lk = findCountryByIso2('LK')!;
    expect(validateNationalNumber('701234567', lk).valid).toBe(true);
  });
});
