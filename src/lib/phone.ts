// Phone country list + validation for admin accounts. Mirrors the backend's
// dial-code ranges (wedding-backend/src/common/phone.util.ts) — keep both in
// sync if a country is added or a range changes.

export interface PhoneCountry {
  iso2: string;
  name: string;
  dial: string;
  /** Allowed national-number digit count (after the dial code, no leading 0). */
  minLen: number;
  maxLen: number;
}

export const PHONE_COUNTRIES: PhoneCountry[] = [
  { iso2: 'LK', name: 'Sri Lanka', dial: '94', minLen: 9, maxLen: 9 },
  { iso2: 'IN', name: 'India', dial: '91', minLen: 10, maxLen: 10 },
  { iso2: 'US', name: 'United States', dial: '1', minLen: 10, maxLen: 10 },
  { iso2: 'CA', name: 'Canada', dial: '1', minLen: 10, maxLen: 10 },
  { iso2: 'GB', name: 'United Kingdom', dial: '44', minLen: 10, maxLen: 10 },
  { iso2: 'CN', name: 'China', dial: '86', minLen: 11, maxLen: 11 },
  { iso2: 'JP', name: 'Japan', dial: '81', minLen: 9, maxLen: 10 },
  { iso2: 'AU', name: 'Australia', dial: '61', minLen: 9, maxLen: 9 },
  { iso2: 'NZ', name: 'New Zealand', dial: '64', minLen: 8, maxLen: 9 },
  // Europe
  { iso2: 'DE', name: 'Germany', dial: '49', minLen: 10, maxLen: 11 },
  { iso2: 'FR', name: 'France', dial: '33', minLen: 9, maxLen: 9 },
  { iso2: 'IT', name: 'Italy', dial: '39', minLen: 9, maxLen: 10 },
  { iso2: 'ES', name: 'Spain', dial: '34', minLen: 9, maxLen: 9 },
  { iso2: 'NL', name: 'Netherlands', dial: '31', minLen: 9, maxLen: 9 },
  { iso2: 'BE', name: 'Belgium', dial: '32', minLen: 8, maxLen: 9 },
  { iso2: 'CH', name: 'Switzerland', dial: '41', minLen: 9, maxLen: 9 },
  { iso2: 'AT', name: 'Austria', dial: '43', minLen: 10, maxLen: 11 },
  { iso2: 'SE', name: 'Sweden', dial: '46', minLen: 7, maxLen: 9 },
  { iso2: 'NO', name: 'Norway', dial: '47', minLen: 8, maxLen: 8 },
  { iso2: 'DK', name: 'Denmark', dial: '45', minLen: 8, maxLen: 8 },
  { iso2: 'FI', name: 'Finland', dial: '358', minLen: 9, maxLen: 10 },
  { iso2: 'IE', name: 'Ireland', dial: '353', minLen: 9, maxLen: 9 },
  { iso2: 'PT', name: 'Portugal', dial: '351', minLen: 9, maxLen: 9 },
  { iso2: 'GR', name: 'Greece', dial: '30', minLen: 10, maxLen: 10 },
  { iso2: 'PL', name: 'Poland', dial: '48', minLen: 9, maxLen: 9 },
  { iso2: 'CZ', name: 'Czech Republic', dial: '420', minLen: 9, maxLen: 9 },
  { iso2: 'HU', name: 'Hungary', dial: '36', minLen: 8, maxLen: 9 },
  { iso2: 'RO', name: 'Romania', dial: '40', minLen: 9, maxLen: 9 },
  { iso2: 'BG', name: 'Bulgaria', dial: '359', minLen: 8, maxLen: 9 },
  { iso2: 'HR', name: 'Croatia', dial: '385', minLen: 8, maxLen: 9 },
  { iso2: 'SK', name: 'Slovakia', dial: '421', minLen: 9, maxLen: 9 },
  { iso2: 'SI', name: 'Slovenia', dial: '386', minLen: 8, maxLen: 8 },
  { iso2: 'EE', name: 'Estonia', dial: '372', minLen: 7, maxLen: 8 },
  { iso2: 'LV', name: 'Latvia', dial: '371', minLen: 8, maxLen: 8 },
  { iso2: 'LT', name: 'Lithuania', dial: '370', minLen: 8, maxLen: 8 },
  { iso2: 'LU', name: 'Luxembourg', dial: '352', minLen: 6, maxLen: 9 },
  { iso2: 'MT', name: 'Malta', dial: '356', minLen: 8, maxLen: 8 },
  { iso2: 'CY', name: 'Cyprus', dial: '357', minLen: 8, maxLen: 8 },
  { iso2: 'IS', name: 'Iceland', dial: '354', minLen: 7, maxLen: 7 },
  { iso2: 'MC', name: 'Monaco', dial: '377', minLen: 8, maxLen: 9 },
  { iso2: 'LI', name: 'Liechtenstein', dial: '423', minLen: 7, maxLen: 9 },
  { iso2: 'AD', name: 'Andorra', dial: '376', minLen: 6, maxLen: 6 },
  { iso2: 'SM', name: 'San Marino', dial: '378', minLen: 6, maxLen: 10 },
  { iso2: 'UA', name: 'Ukraine', dial: '380', minLen: 9, maxLen: 9 },
  { iso2: 'BY', name: 'Belarus', dial: '375', minLen: 9, maxLen: 9 },
  { iso2: 'MD', name: 'Moldova', dial: '373', minLen: 8, maxLen: 8 },
  { iso2: 'AL', name: 'Albania', dial: '355', minLen: 9, maxLen: 9 },
  { iso2: 'BA', name: 'Bosnia and Herzegovina', dial: '387', minLen: 8, maxLen: 8 },
  { iso2: 'RS', name: 'Serbia', dial: '381', minLen: 8, maxLen: 9 },
  { iso2: 'ME', name: 'Montenegro', dial: '382', minLen: 8, maxLen: 8 },
  { iso2: 'MK', name: 'North Macedonia', dial: '389', minLen: 8, maxLen: 8 },
  { iso2: 'XK', name: 'Kosovo', dial: '383', minLen: 8, maxLen: 8 },
];

export const DEFAULT_PHONE_COUNTRY_ISO2 = 'LK';

export function findCountryByIso2(iso2: string): PhoneCountry | undefined {
  return PHONE_COUNTRIES.find((c) => c.iso2 === iso2);
}

export interface PhoneValidationResult {
  valid: boolean;
  error?: string;
}

/** Validates the national-number part only (no dial code, no +). */
export function validateNationalNumber(national: string, country: PhoneCountry): PhoneValidationResult {
  if (!national) return { valid: false, error: 'Phone number is required.' };
  if (!/^[0-9]+$/.test(national)) return { valid: false, error: 'Use digits only, no spaces or symbols.' };
  if (national.startsWith('0')) {
    return { valid: false, error: `Drop the leading 0 — enter the number as dialed after +${country.dial}.` };
  }
  if (national.length < country.minLen || national.length > country.maxLen) {
    const expected =
      country.minLen === country.maxLen ? `${country.minLen} digits` : `${country.minLen}-${country.maxLen} digits`;
    return { valid: false, error: `Enter ${expected} after the +${country.dial} country code for ${country.name}.` };
  }
  return { valid: true };
}

export function toE164(country: PhoneCountry, national: string): string {
  return `+${country.dial}${national}`;
}

/** Splits a stored E.164 string (e.g. "+94701234567") back into country + national number for editing. */
export function parseE164(phone: string | null | undefined): { iso2: string; national: string } {
  const fallback = { iso2: DEFAULT_PHONE_COUNTRY_ISO2, national: '' };
  if (!phone || !phone.startsWith('+')) return fallback;
  const digits = phone.slice(1);
  const byDialLenDesc = [...PHONE_COUNTRIES].sort((a, b) => b.dial.length - a.dial.length);
  const match = byDialLenDesc.find((c) => digits.startsWith(c.dial));
  if (!match) return fallback;
  return { iso2: match.iso2, national: digits.slice(match.dial.length) };
}
