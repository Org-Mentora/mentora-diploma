import { describe, expect, it } from 'vitest';
import { cardFormSchema, emptyCardForm, manualPaymentFormSchema } from './subscription.forms';

const messages = (result: { error?: { issues: { message: string }[] } }) =>
  result.error?.issues.map((issue) => issue.message);

describe('subscription forms', () => {
  const card = {
    ...emptyCardForm,
    holderName: 'Laura Gómez',
    cardNumber: '4242 4242 4242 4242',
    expiry: '12/99',
    cvc: '123',
  };

  it('accepts a valid card and rejects bad numbers, expired cards and bad codes', () => {
    expect(cardFormSchema.safeParse(card).success).toBe(true);
    expect(
      messages(cardFormSchema.safeParse({ ...card, cardNumber: '4242 4242 4242 4241' })),
    ).toEqual(['validation.cardNumber']);
    expect(messages(cardFormSchema.safeParse({ ...card, expiry: '01/20' }))).toEqual([
      'validation.cardExpired',
    ]);
    expect(messages(cardFormSchema.safeParse({ ...card, cvc: '12' }))).toEqual(['validation.cvc']);
  });

  it('rejects a future payment date and a too long reference', () => {
    const payment = { amount: '15000', paidAt: '2020-01-01', method: 'cash', reference: '' };
    expect(manualPaymentFormSchema.safeParse(payment).success).toBe(true);
    expect(
      messages(manualPaymentFormSchema.safeParse({ ...payment, paidAt: '2999-01-01' })),
    ).toEqual(['validation.paymentFuture']);
    expect(
      messages(manualPaymentFormSchema.safeParse({ ...payment, reference: 'x'.repeat(121) })),
    ).toEqual(['validation.referenceLength']);
  });
});
