import type { ErrorResponseDto } from '@mentora/contracts';
import type { SerializedError } from '@reduxjs/toolkit';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { localizeServerMessage, translate as t } from '@/shared/i18n';

export interface UiError {
  code: string;
  message: string;
  field?: string;
  status?: number;
}

function isErrorResponse(data: unknown): data is ErrorResponseDto {
  return typeof data === 'object' && data !== null && 'error' in data;
}

interface ValidationIssue {
  path?: unknown;
  code?: unknown;
  origin?: unknown;
}

function firstIssue(details: unknown): ValidationIssue | undefined {
  if (!Array.isArray(details)) {
    return undefined;
  }
  const [issue] = details as unknown[];
  return typeof issue === 'object' && issue !== null ? (issue as ValidationIssue) : undefined;
}

function fieldOf(details: unknown): string | undefined {
  const issue = firstIssue(details);
  if (issue) {
    const [field] = Array.isArray(issue.path) ? issue.path : [];
    return typeof field === 'string' ? field : undefined;
  }
  if (typeof details === 'object' && details !== null && 'field' in details) {
    const { field } = details as { field: unknown };
    return typeof field === 'string' ? field : undefined;
  }
  return undefined;
}

function messageOf(code: string, message: string, details: unknown): string {
  const issue = firstIssue(details);
  if (code === 'VALIDATION_ERROR' && issue?.code === 'too_big' && issue.origin === 'string') {
    return t('validation.tooLong');
  }
  return localizeServerMessage(message);
}

// Adapter
export class ApiErrorAdapter {
  static messageOf(error: unknown, fallback: string): string {
    return ApiErrorAdapter.toUiError(error)?.message ?? fallback;
  }

  static toUiError(error: unknown): UiError | null {
    if (!error || typeof error !== 'object') {
      return null;
    }
    if ('status' in error) {
      const { status, data } = error as FetchBaseQueryError;
      if (isErrorResponse(data)) {
        const field = fieldOf(data.error.details);
        return {
          code: data.error.code,
          message: messageOf(data.error.code, data.error.message, data.error.details),
          ...(field ? { field } : {}),
          ...(typeof status === 'number' ? { status } : {}),
        };
      }
      if (status === 'FETCH_ERROR') {
        return { code: 'NETWORK_ERROR', message: t('errors.network') };
      }
      return { code: String(status), message: t('errors.unexpected') };
    }
    const serialized = error as SerializedError;
    return {
      code: serialized.code ?? 'UNKNOWN',
      message: serialized.message ?? t('errors.unknown'),
    };
  }
}
