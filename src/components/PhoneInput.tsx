'use client';
import { PHONE_COUNTRIES, findCountryByIso2, validateNationalNumber, type PhoneCountry } from '@/lib/phone';

interface PhoneInputProps {
  iso2: string;
  national: string;
  onChange: (iso2: string, national: string) => void;
  error?: string;
  required?: boolean;
}

/**
 * Country-code dropdown + national-number field. Keeps the dial code and
 * the number the superadmin types as separate pieces of state so we can
 * validate digit count per country (e.g. +94 needs exactly 9 digits after
 * the code, no leading 0) before ever combining them into one E.164 string.
 */
export default function PhoneInput({ iso2, national, onChange, error, required }: PhoneInputProps) {
  const country = findCountryByIso2(iso2) ?? PHONE_COUNTRIES[0];

  function handleNationalChange(raw: string) {
    // Strip everything but digits as the admin types, so a pasted
    // "070-267-5393" still lands as "0702675393" instead of being rejected.
    const digitsOnly = raw.replace(/\D/g, '');
    onChange(country.iso2, digitsOnly);
  }

  return (
    <div>
      <div style={{ display: 'flex', gap: '8px' }}>
        <select
          className="input"
          style={{ flex: '0 0 170px' }}
          value={country.iso2}
          onChange={(e) => onChange(e.target.value, national)}
          aria-label="Country code"
        >
          {PHONE_COUNTRIES.map((c: PhoneCountry) => (
            <option key={c.iso2} value={c.iso2}>
              {c.name} (+{c.dial})
            </option>
          ))}
        </select>
        <input
          type="tel"
          className={`input ${error ? 'input-error' : ''}`}
          style={{ flex: 1 }}
          value={national}
          onChange={(e) => handleNationalChange(e.target.value)}
          required={required}
          inputMode="numeric"
          aria-label="Phone number"
        />
      </div>
      {error && <p className="error-text">{error}</p>}
    </div>
  );
}

export function validatePhoneInput(iso2: string, national: string, required: boolean): string | undefined {
  if (!national) return required ? 'Phone number is required.' : undefined;
  const country = findCountryByIso2(iso2) ?? PHONE_COUNTRIES[0];
  const result = validateNationalNumber(national, country);
  return result.valid ? undefined : result.error;
}
