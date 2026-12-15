import { describe, expect, it } from 'vitest';
import { changePasswordFormSchema, profileFormSchema, registerFormSchema } from './auth.forms';

const profile = {
  firstName: 'Laura',
  lastName: 'Gómez',
  specialty: 'Clinical Psychology',
  licenseNumber: 'MN-1234',
  email: 'laura@example.com',
  phone: '11 5555 0100',
  offices: 'Av. Santa Fe 1234',
};

const messages = (result: { error?: { issues: { message: string }[] } }) =>
  result.error?.issues.map((issue) => issue.message);

describe('auth forms', () => {
  it('requires a password with letters and numbers that matches its confirmation', () => {
    const register = (password: string, confirmPassword = password) =>
      registerFormSchema.safeParse({ ...profile, password, confirmPassword });

    expect(register('Secret123').success).toBe(true);
    expect(messages(register('short1'))).toEqual(['validation.passwordLength']);
    expect(messages(register('12345678'))).toEqual(['validation.passwordLetter']);
    expect(messages(register('abcdefgh'))).toEqual(['validation.passwordNumber']);
    expect(messages(register('Secret123', 'Secret124'))).toEqual(['validation.passwordsMatch']);
  });

  it('limits offices to 5 of up to 200 characters each', () => {
    const offices = (text: string) => profileFormSchema.safeParse({ ...profile, offices: text });

    expect(offices('A\nB\n\nC').success).toBe(true);
    expect(messages(offices('1\n2\n3\n4\n5\n6'))).toEqual(['validation.offices']);
    expect(messages(offices('x'.repeat(201)))).toEqual(['validation.officeLength']);
  });

  it('requires the current password to change it', () => {
    const result = changePasswordFormSchema.safeParse({
      currentPassword: '',
      newPassword: 'Secret123',
      confirmPassword: 'Secret123',
    });
    expect(messages(result)).toEqual(['validation.currentPassword']);
  });
});
