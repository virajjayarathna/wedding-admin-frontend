// Email normalization/validation shared across admin forms. Mirrors the
// backend's src/common/email.util.ts — keep both in sync.

// isSimpleEmail's 254-char cap below bounds this pattern's backtracking.
const SIMPLE_EMAIL_PATTERN =
  // eslint-disable-next-line security/detect-unsafe-regex
  /^[a-z0-9](?:[a-z0-9._%+-]*[a-z0-9])?@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/;

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isSimpleEmail(email: string): boolean {
  // RFC 5321 caps an address at 254 chars. Rejecting longer input before the
  // regex runs bounds its backtracking, closing a ReDoS on attacker-supplied
  // strings (security/detect-unsafe-regex).
  if (email.length > 254) return false;
  return SIMPLE_EMAIL_PATTERN.test(email);
}

export function validateEmail(raw: string): { valid: boolean; error?: string } {
  const normalized = normalizeEmail(raw);
  if (!normalized) return { valid: false, error: 'Email is required.' };
  if (!isSimpleEmail(normalized)) {
    return { valid: false, error: 'Enter a valid email using only letters, numbers and . _ % + - characters.' };
  }
  return { valid: true };
}

/** Both dates are plain yyyy-mm-dd strings from an <input type="date">. */
export function validateSubscriptionRange(start: string, end: string): { valid: boolean; error?: string } {
  if (!start || !end) return { valid: true };
  if (end < start) {
    return { valid: false, error: 'End date cannot be before the start date.' };
  }
  return { valid: true };
}
