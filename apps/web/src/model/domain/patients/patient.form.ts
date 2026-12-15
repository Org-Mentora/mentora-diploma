import type { PatientDto, PatientInputDto } from '@mentora/contracts';
import { format } from 'date-fns';
import { z } from 'zod';

export const PATIENT_GENDERS = ['female', 'male', 'non_binary', 'other', 'undisclosed'] as const;
export type PatientGender = (typeof PATIENT_GENDERS)[number];

const LEGACY_GENDERS: Record<string, PatientGender> = {
  f: 'female',
  female: 'female',
  femenino: 'female',
  mujer: 'female',
  m: 'male',
  male: 'male',
  masculino: 'male',
  hombre: 'male',
  non_binary: 'non_binary',
  'non-binary': 'non_binary',
  'no binario': 'non_binary',
  other: 'other',
  otro: 'other',
  undisclosed: 'undisclosed',
};

const isGender = (value: string): value is PatientGender =>
  (PATIENT_GENDERS as readonly string[]).includes(value);

const required = z.string().trim().min(1, 'validation.required');

export const patientFormSchema = z
  .object({
    firstName: required.max(80, 'validation.tooLong'),
    lastName: required.max(80, 'validation.tooLong'),
    dni: required.refine(
      (value) => /^\d{7,8}$/.test(value.replace(/[.\s-]/g, '')),
      'validation.dni',
    ),
    birthDate: required
      .refine((value) => value <= format(new Date(), 'yyyy-MM-dd'), 'validation.birthDateFuture')
      .refine((value) => value === '' || value >= '1900-01-01', 'validation.birthDateRange'),
    gender: z
      .string()
      .refine(
        (value) => (PATIENT_GENDERS as readonly string[]).includes(value),
        'validation.selectOption',
      ),
    phone: z.string().trim().min(6, 'validation.phone').max(30, 'validation.tooLong'),
    email: required.pipe(z.email('validation.email')),
    address: z.string().trim().max(200, 'validation.tooLong'),
    healthInsurance: z.string().trim().max(120, 'validation.tooLong'),
    memberNumber: z.string().trim().max(60, 'validation.tooLong'),
    familyContactName: z.string().trim().max(120, 'validation.tooLong'),
    familyContactPhone: z.string().trim().max(30, 'validation.tooLong'),
    debt: z.string().refine((v) => v === '' || Number(v) >= 0, 'validation.nonNegative'),
    allergies: z
      .string()
      .refine((value) => {
        const items = value.split(',').map((allergy) => allergy.trim());
        return items.length <= 50 && items.every((allergy) => allergy.length <= 80);
      }, 'validation.tooLong')
      .meta({ description: 'Comma separated' }),
    observations: z.string().trim().max(2000, 'validation.tooLong'),
  })
  .superRefine((values, ctx) => {
    const name = values.familyContactName.trim();
    const phone = values.familyContactPhone.trim();
    if (name && !phone) {
      ctx.addIssue({
        code: 'custom',
        path: ['familyContactPhone'],
        message: 'validation.familyContact',
      });
    }
    if (phone && !name) {
      ctx.addIssue({
        code: 'custom',
        path: ['familyContactName'],
        message: 'validation.familyContact',
      });
    }
  });

export type PatientFormValues = z.infer<typeof patientFormSchema>;

export const emptyPatientForm: PatientFormValues = {
  firstName: '',
  lastName: '',
  dni: '',
  birthDate: '',
  gender: '',
  phone: '',
  email: '',
  address: '',
  healthInsurance: '',
  memberNumber: '',
  familyContactName: '',
  familyContactPhone: '',
  debt: '',
  allergies: '',
  observations: '',
};

const orNull = (value: string) => (value.trim() === '' ? null : value.trim());

export class PatientForm {
  static genderOf(value: string | null): PatientGender | null {
    const key = value?.trim().toLowerCase() ?? '';
    return LEGACY_GENDERS[key] ?? null;
  }

  static fromDto(dto: PatientDto): PatientFormValues {
    return {
      firstName: dto.firstName,
      lastName: dto.lastName,
      dni: dto.dni,
      birthDate: dto.birthDate ?? '',
      gender: PatientForm.genderOf(dto.gender) ?? '',
      phone: dto.phone ?? '',
      email: dto.email ?? '',
      address: dto.address ?? '',
      healthInsurance: dto.healthInsurance ?? '',
      memberNumber: dto.memberNumber ?? '',
      familyContactName: dto.familyContact?.name ?? '',
      familyContactPhone: dto.familyContact?.phone ?? '',
      debt: dto.debt ? String(dto.debt) : '',
      allergies: dto.allergies.join(', '),
      observations: dto.observations ?? '',
    };
  }

  static toInput(values: PatientFormValues): PatientInputDto {
    const contactName = values.familyContactName.trim();
    const contactPhone = values.familyContactPhone.trim();
    return {
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      dni: values.dni.replace(/[.\s-]/g, ''),
      birthDate: values.birthDate,
      gender: isGender(values.gender) ? values.gender : 'undisclosed',
      phone: values.phone.trim(),
      email: values.email.trim(),
      address: orNull(values.address),
      healthInsurance: orNull(values.healthInsurance),
      memberNumber: orNull(values.memberNumber),
      familyContact:
        contactName && contactPhone ? { name: contactName, phone: contactPhone } : null,
      debt: values.debt === '' ? 0 : Number(values.debt),
      allergies: values.allergies
        .split(',')
        .map((allergy) => allergy.trim())
        .filter(Boolean),
      observations: orNull(values.observations),
    };
  }
}
