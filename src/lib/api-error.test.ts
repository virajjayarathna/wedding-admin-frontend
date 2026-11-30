import { describe, expect, it } from 'vitest';
import { errorMessage } from './api-error';

describe('errorMessage', () => {
  it('returns a string message as-is', () => {
    expect(errorMessage({ message: 'Email not found' }, 'fallback')).toBe('Email not found');
  });

  it('joins a NestJS-style validation array', () => {
    expect(errorMessage({ message: ['email must be valid', 'password is required'] }, 'fallback')).toBe(
      'email must be valid password is required'
    );
  });

  it('falls back on an empty array', () => {
    expect(errorMessage({ message: [] }, 'fallback')).toBe('fallback');
  });

  it('falls back on null/non-object input', () => {
    expect(errorMessage(null, 'fallback')).toBe('fallback');
    expect(errorMessage('oops', 'fallback')).toBe('fallback');
  });
});
