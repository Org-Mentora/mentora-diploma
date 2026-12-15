import type { CreateBookingRequestDto } from '@mentora/contracts';
import { format } from 'date-fns';
import { z } from 'zod';

export const publicBookingSchema = z
  .object({
    firstName: z.string().trim().min(1, 'validation.required').max(80, 'validation.tooLong'),
    lastName: z.string().trim().min(1, 'validation.required').max(80, 'validation.tooLong'),
    dni: z.string().refine((v) => /^\d{7,8}$/.test(v.replace(/[.\s-]/g, '')), 'validation.dni'),
    birthDate: z
      .string()
      .refine(
        (v) => v === '' || v <= format(new Date(), 'yyyy-MM-dd'),
        'validation.birthDateFuture',
      )
      .refine((v) => v === '' || v >= '1900-01-01', 'validation.birthDateRange'),
    phone: z
      .string()
      .trim()
      .refine((v) => v === '' || v.length >= 6, 'validation.phone')
      .refine((v) => v.length <= 40, 'validation.tooLong'),
    email: z.union([z.literal(''), z.email('validation.email')]),
    reason: z.string().trim().max(500, 'validation.tooLong'),
    modality: z.enum(['in_person', 'virtual']),
    website: z.string(),
  })
  .refine((v) => v.phone !== '' || v.email !== '', {
    message: 'validation.contact',
    path: ['phone'],
  });

export type PublicBookingFormValues = z.infer<typeof publicBookingSchema>;

export class PublicBookingForm {
  static defaults(modality: 'in_person' | 'virtual'): PublicBookingFormValues {
    return {
      firstName: '',
      lastName: '',
      dni: '',
      birthDate: '',
      phone: '',
      email: '',
      reason: '',
      modality,
      website: '',
    };
  }

  static toRequest(values: PublicBookingFormValues, startsAt: string): CreateBookingRequestDto {
    return {
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      dni: values.dni,
      birthDate: values.birthDate || null,
      phone: values.phone.trim() || null,
      email: values.email.trim() || null,
      reason: values.reason.trim() || null,
      modality: values.modality,
      startsAt,
      ...(values.website ? { website: values.website } : {}),
    };
  }
}
