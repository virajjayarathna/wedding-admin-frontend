import { describe, expect, it } from 'vitest';
import { loginRequestSchema } from './schema';

describe('loginRequestSchema', () => {
  it('accepts a valid admin login payload and normalizes the email', () => {
    const result = loginRequestSchema.safeParse({
      role: 'ADMIN',
      email: '  Couple@Example.com ',
      password: 'secret',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe('couple@example.com');
    }
  });

  it('rejects an invalid role', () => {
    const result = loginRequestSchema.safeParse({
      role: 'ROOT',
      email: 'a@b.com',
      password: 'secret',
    });
    expect(result.success).toBe(false);
  });

  it('rejects a missing password', () => {
    const result = loginRequestSchema.safeParse({
      role: 'ADMIN',
      email: 'a@b.com',
      password: '',
    });
    expect(result.success).toBe(false);
  });
});
