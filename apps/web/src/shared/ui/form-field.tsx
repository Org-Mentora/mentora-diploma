import type { ReactNode } from 'react';
import { useTranslation } from '@/shared/i18n';
import { cn } from '@/shared/lib/utils';
import { Label } from './label';

interface FormFieldProps {
  id: string;
  label?: string;
  error?: string | undefined;
  hint?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}

function FormField({ id, label, error, hint, required, className, children }: FormFieldProps) {
  const { t } = useTranslation();
  return (
    <div className={cn('grid content-start gap-2', className)}>
      {label && (
        <Label htmlFor={id}>
          {label}
          {required && (
            <span aria-hidden="true" className="-ml-1.5 text-destructive">
              *
            </span>
          )}
        </Label>
      )}
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-destructive text-sm">
          {t(error)}
        </p>
      ) : hint ? (
        <p className="text-muted-foreground text-xs">{t(hint)}</p>
      ) : null}
    </div>
  );
}

export { FormField };
