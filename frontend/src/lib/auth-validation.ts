export type MotherRegistration = {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^\+?[1-9]\d{6,14}$/;

export function isValidEmail(value: string): boolean {
  return emailPattern.test(value.trim());
}

export function normalizePhone(value: string): string {
  return value.trim().replace(/[\s().-]/g, '');
}

export function validateMotherRegistration(input: MotherRegistration): string[] {
  const errors: string[] = [];
  if (!input.name.trim()) errors.push('Enter your full name.');
  if (!isValidEmail(input.email)) errors.push('Enter a valid email address.');
  if (!phonePattern.test(normalizePhone(input.phone))) errors.push('Enter a valid phone number.');
  if (!isStrongPassword(input.password)) {
    errors.push('Use at least 10 characters with uppercase, lowercase, a number, and a symbol.');
  }
  if (input.password !== input.confirmPassword) errors.push('Passwords do not match.');
  return errors;
}

export function isStrongPassword(value: string): boolean {
  return value.length >= 10
    && value.length <= 128
    && /[a-z]/.test(value)
    && /[A-Z]/.test(value)
    && /\d/.test(value)
    && /[^A-Za-z0-9]/.test(value);
}
