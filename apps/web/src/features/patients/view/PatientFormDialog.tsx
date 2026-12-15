import type { ReactNode } from 'react';
import { useTranslation } from '@/shared/i18n';
import { Button } from '@/shared/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog';
import { FormField } from '@/shared/ui/form-field';
import { Input } from '@/shared/ui/input';
import { NativeSelect } from '@/shared/ui/select';
import { Textarea } from '@/shared/ui/textarea';
import {
  type PatientFormValues,
  usePatientFormViewModel,
} from '../viewmodel/usePatientFormViewModel';

interface PatientFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patientId?: string;
  onSaved?: (patientId: string) => void;
}

type TextField = Exclude<keyof PatientFormValues, 'gender' | 'observations'>;

interface FieldSpec {
  name: TextField;
  label: string;
  type?: string;
  hint?: string;
  required?: boolean;
  autoComplete?: string;
  wide?: boolean;
}

const PERSONAL: FieldSpec[] = [
  { name: 'firstName', label: 'patients.form.firstName', required: true, autoComplete: 'off' },
  { name: 'lastName', label: 'patients.form.lastName', required: true, autoComplete: 'off' },
  { name: 'dni', label: 'patients.form.dni', required: true, autoComplete: 'off' },
  { name: 'birthDate', label: 'patients.field.birthDate', type: 'date', required: true },
];

const CONTACT: FieldSpec[] = [
  { name: 'phone', label: 'patients.field.phone', type: 'tel', required: true },
  { name: 'email', label: 'patients.field.email', type: 'email', required: true },
  { name: 'address', label: 'patients.field.address', wide: true },
];

const ADMINISTRATIVE: FieldSpec[] = [
  { name: 'healthInsurance', label: 'patients.field.healthInsurance' },
  { name: 'memberNumber', label: 'patients.form.memberNumber' },
  { name: 'debt', label: 'patients.field.debt', type: 'number' },
];

const FAMILY: FieldSpec[] = [
  { name: 'familyContactName', label: 'patients.form.familyContactName' },
  { name: 'familyContactPhone', label: 'patients.form.familyContactPhone', type: 'tel' },
];

export function PatientFormDialog({
  open,
  onOpenChange,
  patientId,
  onSaved,
}: PatientFormDialogProps) {
  const { t } = useTranslation();
  const { form, genderOptions, isEdit, isSubmitting, error, submit } = usePatientFormViewModel({
    patientId,
    onSaved: (id) => {
      onOpenChange(false);
      onSaved?.(id);
    },
  });
  const { errors } = form.formState;

  const renderField = (field: FieldSpec) => (
    <FormField
      key={field.name}
      id={field.name}
      label={t(field.label)}
      error={errors[field.name]?.message}
      required={field.required ?? false}
      {...(field.wide ? { className: 'sm:col-span-2' } : {})}
      {...(field.hint ? { hint: field.hint } : {})}
    >
      <Input
        id={field.name}
        type={field.type ?? 'text'}
        required={field.required}
        autoComplete={field.autoComplete}
        aria-invalid={!!errors[field.name]}
        aria-describedby={errors[field.name] ? `${field.name}-error` : undefined}
        {...(field.type === 'number' ? { min: 0, step: 'any', inputMode: 'decimal' as const } : {})}
        {...form.register(field.name)}
      />
    </FormField>
  );

  const section = (title: string, children: ReactNode, hint?: string) => (
    <fieldset className="grid gap-4 sm:grid-cols-2">
      <legend className="mb-3 font-semibold text-muted-foreground text-xs uppercase tracking-wide">
        {title}
      </legend>
      {hint && <p className="-mt-2 text-muted-foreground text-xs sm:col-span-2">{t(hint)}</p>}
      {children}
    </fieldset>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? t('patients.form.editTitle') : t('patients.list.new')}
          </DialogTitle>
          <DialogDescription>{t('patients.form.newDescription')}</DialogDescription>
        </DialogHeader>
        <form id="patient-form" className="grid gap-7" noValidate onSubmit={submit}>
          {section(
            t('patients.form.section.personal'),
            <>
              {PERSONAL.map(renderField)}
              <FormField
                id="gender"
                label={t('patients.field.gender')}
                error={errors.gender?.message}
                required
              >
                <NativeSelect
                  id="gender"
                  required
                  placeholder={t('patients.form.selectGender')}
                  aria-invalid={!!errors.gender}
                  {...form.register('gender')}
                >
                  {genderOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </NativeSelect>
              </FormField>
            </>,
          )}
          {section(t('patients.form.section.contact'), CONTACT.map(renderField))}
          {section(t('patients.form.section.administrative'), ADMINISTRATIVE.map(renderField))}
          {section(
            t('patients.form.section.family'),
            FAMILY.map(renderField),
            'patients.form.familyContactHint',
          )}
          {section(
            t('patients.form.section.clinical'),
            <>
              <FormField
                id="allergies"
                label={t('patients.allergies')}
                hint="patients.form.allergiesHint"
                className="sm:col-span-2"
                error={errors.allergies?.message}
              >
                <Input id="allergies" {...form.register('allergies')} />
              </FormField>
              <FormField
                id="observations"
                label={t('patients.form.observations')}
                className="sm:col-span-2"
                error={errors.observations?.message}
              >
                <Textarea id="observations" rows={4} {...form.register('observations')} />
              </FormField>
            </>,
          )}
        </form>
        {error && (
          <p role="alert" className="text-destructive text-sm">
            {error.message}
          </p>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form="patient-form" disabled={isSubmitting}>
            {isSubmitting ? t('common.saving') : t('common.save')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
