import type { PatientDto } from '@mentora/contracts';
import { describe, expect, it } from 'vitest';
import { PatientAdapter } from './PatientAdapter';
import { PatientForm, patientFormSchema } from './patient.form';

const dto: PatientDto = {
  id: 'p-1',
  firstName: 'Juan',
  lastName: 'Pérez',
  fullName: 'Juan Pérez',
  dni: '30123456',
  birthDate: '1990-06-16',
  age: 39,
  gender: null,
  phone: '+54 11 5555 0000',
  email: null,
  address: null,
  healthInsurance: 'OSDE',
  memberNumber: '123',
  familyContact: { name: 'Ana', phone: '+54 11 1111 1111' },
  debt: 0,
  allergies: ['Penicillin'],
  observations: null,
  status: 'discharged',
  statusChangedAt: '2030-01-01T10:00:00.000Z',
  statusOrigin: 'manual',
  registeredAt: '2029-01-01T10:00:00.000Z',
  lastConsultationAt: null,
};

describe('PatientAdapter', () => {
  it('formats the DNI with thousands separators', () => {
    expect(PatientAdapter.formatDni('30123456')).toBe('30.123.456');
    expect(PatientAdapter.formatDni('5123456')).toBe('5.123.456');
  });

  it('builds the profile with labels and placeholders', () => {
    const profile = PatientAdapter.toProfile(dto);

    expect(profile.headline).toBe('DNI 30.123.456 · 39 years');
    expect(profile.statusLabel).toBe('Discharged');
    expect(profile.statusTone).toBe('secondary');
    expect(profile.details).toContainEqual({ label: 'Birth date', value: '16/06/1990' });
    expect(profile.details).toContainEqual({ label: 'Health insurance', value: 'OSDE · #123' });
    expect(profile.details).toContainEqual({ label: 'Email', value: '—' });
    expect(profile.details).toContainEqual({ label: 'Debt', value: 'No debt' });
  });
});

describe('PatientForm', () => {
  it('round-trips a DTO and converts the form to the API contract', () => {
    const values = PatientForm.fromDto(dto);
    expect(values.allergies).toBe('Penicillin');

    const input = PatientForm.toInput({
      ...values,
      dni: '30.123.456',
      allergies: 'Penicillin, latex ,',
      familyContactPhone: '',
      debt: '1500',
      email: ' juan@example.com ',
      gender: 'male',
    });

    expect(input).toMatchObject({
      dni: '30123456',
      allergies: ['Penicillin', 'latex'],
      familyContact: null,
      debt: 1500,
      email: 'juan@example.com',
      gender: 'male',
    });
  });

  it('maps legacy free-text genders to the fixed options', () => {
    expect(PatientForm.genderOf('Male')).toBe('male');
    expect(PatientForm.genderOf('Femenino')).toBe('female');
    expect(PatientForm.genderOf('unknown')).toBeNull();
    expect(PatientForm.genderOf(null)).toBeNull();
    expect(PatientAdapter.genderLabel('Female')).toBe('Female');
    expect(PatientAdapter.genderLabel('Custom')).toBe('Custom');
  });

  it('requires birth date, gender, phone and email, and a complete family contact', () => {
    const valid = { ...PatientForm.fromDto(dto), gender: 'male', email: 'juan@example.com' };
    expect(patientFormSchema.safeParse(valid).success).toBe(true);

    const issues = (values: Record<string, string>) =>
      patientFormSchema
        .safeParse({ ...valid, ...values })
        .error?.issues.map((i) => [i.path[0], i.message]);

    expect(issues({ birthDate: '', gender: '', phone: '', email: '' })).toEqual([
      ['birthDate', 'validation.required'],
      ['gender', 'validation.selectOption'],
      ['phone', 'validation.phone'],
      ['email', 'validation.required'],
    ]);
    expect(issues({ birthDate: '2999-01-01' })).toEqual([
      ['birthDate', 'validation.birthDateFuture'],
    ]);
    expect(issues({ familyContactPhone: '' })).toEqual([
      ['familyContactPhone', 'validation.familyContact'],
    ]);
    expect(issues({ familyContactName: '' })).toEqual([
      ['familyContactName', 'validation.familyContact'],
    ]);
  });
});
