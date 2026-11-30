'use client';

import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  PHONE_COUNTRIES,
  DEFAULT_PHONE_COUNTRY_ISO2,
  findCountryByIso2,
  parseE164,
  toE164,
  validateNationalNumber,
} from '@/lib/phone';

interface PhoneInputProps {
  /** Stored/submitted as a single E.164 string, e.g. "+94701234567". */
  value: string;
  onChange: (e164: string) => void;
  'aria-invalid'?: boolean;
}

/**
 * Country-code dropdown + national-number field, composited into one E.164
 * value — so it drops straight into an RHF field via <Controller> without a
 * form-level special case for "this one field is actually two inputs".
 */
export function PhoneInput({ value, onChange, 'aria-invalid': ariaInvalid }: PhoneInputProps) {
  const { iso2, national } = parseE164(value);
  const country = findCountryByIso2(iso2) ?? PHONE_COUNTRIES[0];

  function handleCountryChange(nextIso2: string) {
    const nextCountry = findCountryByIso2(nextIso2) ?? PHONE_COUNTRIES[0];
    onChange(national ? toE164(nextCountry, national) : '');
  }

  function handleNationalChange(raw: string) {
    // Strip everything but digits as the admin types, so a pasted
    // "070-267-5393" still lands as "0702675393" instead of being rejected.
    const digitsOnly = raw.replace(/\D/g, '');
    onChange(digitsOnly ? toE164(country, digitsOnly) : '');
  }

  return (
    <div className="flex gap-2">
      <Select value={country.iso2} onValueChange={handleCountryChange}>
        <SelectTrigger className="w-[150px]" aria-label="Country code">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {PHONE_COUNTRIES.map((c) => (
            <SelectItem key={c.iso2} value={c.iso2}>
              {c.name} (+{c.dial})
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Input
        type="tel"
        inputMode="numeric"
        className="flex-1"
        value={national}
        onChange={(e) => handleNationalChange(e.target.value)}
        aria-label="Phone number"
        aria-invalid={ariaInvalid}
      />
    </div>
  );
}

export function validatePhoneInput(e164: string, required: boolean): string | undefined {
  const { iso2, national } = parseE164(e164);
  if (!national) return required ? 'Phone number is required.' : undefined;
  const country = findCountryByIso2(iso2) ?? PHONE_COUNTRIES[0];
  const result = validateNationalNumber(national, country);
  return result.valid ? undefined : result.error;
}

export { DEFAULT_PHONE_COUNTRY_ISO2 };
