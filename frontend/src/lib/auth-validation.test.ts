import { describe, expect, it } from 'vitest';
import { isStrongPassword, normalizePhone, validateMotherRegistration } from './auth-validation';

const validRegistration = {
  name: 'Asha Mother',
  email: 'asha@example.in',
  phone: '+91 98765-43210',
  password: 'MaaSaathi!2026',
  confirmPassword: 'MaaSaathi!2026',
};

describe('mother account validation', () => {
  it('accepts valid details and normalizes common phone formatting', () => {
    expect(validateMotherRegistration(validRegistration)).toEqual([]);
    expect(normalizePhone(validRegistration.phone)).toBe('+919876543210');
  });

  it('reports invalid required values, contact details, and mismatched passwords', () => {
    expect(validateMotherRegistration({
      ...validRegistration,
      name: ' ',
      email: 'not-an-email',
      phone: '123',
      password: 'weak',
      confirmPassword: 'different',
    })).toHaveLength(5);
  });

  it('requires a strong bounded password', () => {
    expect(isStrongPassword('MaaSaathi!2026')).toBe(true);
    expect(isStrongPassword('alllowercase1!')).toBe(false);
    expect(isStrongPassword('A1!short')).toBe(false);
    expect(isStrongPassword(`Aa1!${'x'.repeat(125)}`)).toBe(false);
  });
});
