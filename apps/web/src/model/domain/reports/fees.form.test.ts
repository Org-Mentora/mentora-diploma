import { describe, expect, it } from 'vitest';
import { FeesForm, feesFormSchema } from './fees.form';

const empty = { first_visit: '', control: '', follow_up: '', medication: '', other: '' };

describe('FeesForm', () => {
  it('maps empty amounts to no fee and numbers to amounts', () => {
    expect(FeesForm.toRequest({ ...empty, control: '15000' }).amounts).toEqual({
      first_visit: null,
      control: 15000,
      follow_up: null,
      medication: null,
      other: null,
    });
  });

  it('rejects zero, negative and too large amounts', () => {
    const issue = (control: string) =>
      feesFormSchema.safeParse({ ...empty, control }).error?.issues[0]?.message;
    expect(issue('0')).toBe('validation.fee');
    expect(issue('-5')).toBe('validation.fee');
    expect(issue('100000001')).toBe('validation.feeMax');
    expect(issue('100000000')).toBeUndefined();
  });
});
