import type {
  AddPaymentMethodRequestDto,
  ManualPaymentRequestDto,
  UpdatePaymentMethodRequestDto,
} from '@mentora/contracts';
import { format } from 'date-fns';
import { z } from 'zod';

const EXPIRY = /^(0[1-9]|1[0-2])\/(\d{2})$/;

const passesLuhn = (digits: string): boolean => {
  let sum = 0;
  for (let index = 0; index < digits.length; index++) {
    let digit = Number(digits[digits.length - 1 - index]);
    if (index % 2 === 1) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    sum += digit;
  }
  return sum % 10 === 0;
};

const notExpired = (value: string): boolean => {
  const match = EXPIRY.exec(value.trim());
  if (!match) {
    return true;
  }
  const now = new Date();
  const year = 2000 + Number(match[2]);
  const month = Number(match[1]);
  return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);
};

const expiry = z
  .string()
  .trim()
  .regex(EXPIRY, 'validation.expiry')
  .refine(notExpired, 'validation.cardExpired');

export const cardFormSchema = z.object({
  holderName: z.string().trim().min(1, 'validation.required').max(120, 'validation.tooLong'),
  cardNumber: z.string().refine((value) => {
    const digits = value.replace(/[\s-]/g, '');
    return /^\d{13,19}$/.test(digits) && passesLuhn(digits);
  }, 'validation.cardNumber'),
  expiry,
  cvc: z
    .string()
    .trim()
    .regex(/^\d{3,4}$/, 'validation.cvc'),
  makeDefault: z.boolean(),
});

export const editCardFormSchema = z.object({
  holderName: z.string().trim().min(1, 'validation.required').max(120, 'validation.tooLong'),
  expiry,
});

export const manualPaymentFormSchema = z.object({
  amount: z.string().refine((value) => Number(value) > 0, 'validation.amountPaid'),
  paidAt: z.iso
    .date('validation.paymentDate')
    .refine((value) => value <= format(new Date(), 'yyyy-MM-dd'), 'validation.paymentFuture'),
  method: z.enum(['bank_transfer', 'cash', 'card', 'other']),
  reference: z.string().trim().max(120, 'validation.referenceLength'),
});

export type CardFormValues = z.infer<typeof cardFormSchema>;
export type EditCardFormValues = z.infer<typeof editCardFormSchema>;
export type ManualPaymentFormValues = z.infer<typeof manualPaymentFormSchema>;

export const emptyCardForm: CardFormValues = {
  holderName: '',
  cardNumber: '',
  expiry: '',
  cvc: '',
  makeDefault: false,
};

export const MANUAL_METHOD_LABEL: Record<ManualPaymentFormValues['method'], string> = {
  bank_transfer: 'subscription.manualMethod.bank_transfer',
  cash: 'subscription.manualMethod.cash',
  card: 'subscription.manualMethod.card',
  other: 'subscription.manualMethod.other',
};

function parseExpiry(expiry: string): { expMonth: number; expYear: number } {
  const [, month, year] = EXPIRY.exec(expiry.trim()) ?? [];
  return { expMonth: Number(month), expYear: 2000 + Number(year) };
}

export class SubscriptionForms {
  static toAddCard(values: CardFormValues): AddPaymentMethodRequestDto {
    return {
      holderName: values.holderName.trim(),
      cardNumber: values.cardNumber.replace(/[\s-]/g, ''),
      cvc: values.cvc.trim(),
      makeDefault: values.makeDefault,
      ...parseExpiry(values.expiry),
    };
  }

  static toEditCard(values: EditCardFormValues): UpdatePaymentMethodRequestDto {
    return { holderName: values.holderName.trim(), ...parseExpiry(values.expiry) };
  }

  static manualDefaults(price: number | null, today: string): ManualPaymentFormValues {
    return {
      amount: price ? String(price) : '',
      paidAt: today,
      method: 'bank_transfer',
      reference: '',
    };
  }

  static toManualPayment(values: ManualPaymentFormValues): ManualPaymentRequestDto {
    return {
      amount: Number(values.amount),
      paidAt: values.paidAt,
      method: values.method,
      reference: values.reference.trim() || null,
    };
  }
}
