import { describe, expect, it } from 'vitest';
import { translate as t } from '@/shared/i18n';
import { ApiErrorAdapter } from './ApiErrorAdapter';

const validationError = (issue: Record<string, unknown>) => ({
  status: 400,
  data: {
    error: { code: 'VALIDATION_ERROR', message: 'Request validation failed', details: [issue] },
  },
});

describe('ApiErrorAdapter', () => {
  it('points a validation error at the field of its first issue', () => {
    const error = ApiErrorAdapter.toUiError(
      validationError({ origin: 'string', code: 'too_big', maximum: 80, path: ['firstName'] }),
    );

    expect(error).toMatchObject({
      code: 'VALIDATION_ERROR',
      field: 'firstName',
      message: t('validation.tooLong'),
      status: 400,
    });
  });

  it('keeps the general message for issues that are not text length', () => {
    const error = ApiErrorAdapter.toUiError(
      validationError({ origin: 'number', code: 'too_big', maximum: 240, path: ['fee'] }),
    );

    expect(error?.field).toBe('fee');
    expect(error?.message).not.toBe(t('validation.tooLong'));
  });

  it('still reads a field named by a domain error', () => {
    const error = ApiErrorAdapter.toUiError({
      status: 409,
      data: { error: { code: 'DUPLICATE_DNI', message: 'DNI taken', details: { field: 'dni' } } },
    });

    expect(error?.field).toBe('dni');
  });
});
