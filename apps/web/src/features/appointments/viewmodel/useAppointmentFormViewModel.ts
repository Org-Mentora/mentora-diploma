import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo, useState } from 'react';
import { type UseFormReturn, useForm } from 'react-hook-form';
import { ApiErrorAdapter, type UiError } from '@/model/api/ApiErrorAdapter';
import {
  useCancelAppointmentMutation,
  useGetAppointmentQuery,
  useRescheduleAppointmentMutation,
  useScheduleAppointmentMutation,
  useSearchPatientsQuery,
} from '@/model/api/generated/mentoraApi';
import {
  APPOINTMENT_TYPES,
  MODALITIES,
  modalityLabel,
  typeLabel,
} from '@/model/domain/appointments/AgendaAdapter';
import {
  AppointmentForm,
  type AppointmentFormValues,
  appointmentFormSchema,
} from '@/model/domain/appointments/appointment.form';
import { PatientAdapter } from '@/model/domain/patients/PatientAdapter';
import { useUserFeedback } from '@/model/platform/Platform';
import { useTranslation } from '@/shared/i18n';
import { useDebouncedValue } from '@/shared/lib/useDebouncedValue';

export type { AppointmentFormValues };

export interface Option {
  value: string;
  label: string;
}

export interface AppointmentFormViewModel {
  form: UseFormReturn<AppointmentFormValues>;
  isEdit: boolean;
  isCancelled: boolean;
  patientName: string;
  virtualMeeting: { patientId: string; appointmentId: string } | null;
  patientSearch: string;
  setPatientSearch: (term: string) => void;
  patientOptions: Option[];
  typeOptions: Option[];
  modalityOptions: Option[];
  error: UiError | null;
  isSubmitting: boolean;
  submit: () => Promise<void>;
  isConfirmingCancel: boolean;
  requestCancel: () => void;
  abortCancel: () => void;
  confirmCancel: () => Promise<void>;
}

interface Options {
  appointmentId?: string | undefined;
  day: Date;
  onDone: () => void;
}

const toOptions = <T extends string>(values: T[], label: (value: T) => string): Option[] =>
  values.map((value) => ({ value, label: label(value) }));

const SERVER_FIELDS: Record<string, 'time' | 'durationMinutes' | 'fee' | 'patientId'> = {
  startsAt: 'time',
  durationMinutes: 'durationMinutes',
  fee: 'fee',
  patientId: 'patientId',
};

// ViewModel
export function useAppointmentFormViewModel({
  appointmentId,
  day,
  onDone,
}: Options): AppointmentFormViewModel {
  const { t } = useTranslation();
  const feedback = useUserFeedback();
  const isEdit = Boolean(appointmentId);
  const { data: appointment } = useGetAppointmentQuery(
    { id: appointmentId ?? '' },
    { skip: !appointmentId },
  );
  const [schedule, scheduling] = useScheduleAppointmentMutation();
  const [reschedule, rescheduling] = useRescheduleAppointmentMutation();
  const [cancel, cancelling] = useCancelAppointmentMutation();
  const [error, setError] = useState<UiError | null>(null);
  const [isConfirmingCancel, setConfirmingCancel] = useState(false);

  const form = useForm<AppointmentFormValues>({
    resolver: zodResolver(appointmentFormSchema),
    defaultValues: AppointmentForm.defaults(day),
  });

  useEffect(() => {
    if (appointment) {
      form.reset(AppointmentForm.fromDto(appointment));
    }
  }, [appointment, form]);

  const [patientSearch, setPatientSearch] = useState('');
  const term = useDebouncedValue(patientSearch.trim());
  const { data: patients } = useSearchPatientsQuery(term ? { q: term } : {}, { skip: isEdit });
  const patientOptions = useMemo(
    () =>
      (patients?.items ?? [])
        .filter((p) => p.status !== 'discharged')
        .map((p) => ({
          value: p.id,
          label: `${p.fullName} · DNI ${PatientAdapter.formatDni(p.dni)}`,
        })),
    [patients],
  );

  const fail = (caught: unknown) => {
    const uiError = ApiErrorAdapter.toUiError(caught);
    const field = uiError?.field ? SERVER_FIELDS[uiError.field] : undefined;
    if (uiError && field) {
      form.setError(field, { message: uiError.message });
    } else {
      setError(uiError);
    }
  };

  const submit = form.handleSubmit(async (values) => {
    setError(null);
    try {
      if (isEdit && appointmentId) {
        await reschedule({
          id: appointmentId,
          rescheduleAppointmentRequestDto: AppointmentForm.toReschedule(values),
        }).unwrap();
        feedback.success(t('agenda.updated'));
      } else {
        await schedule({
          scheduleAppointmentRequestDto: AppointmentForm.toSchedule(values),
        }).unwrap();
        feedback.success(t('agenda.scheduled'));
      }
      onDone();
    } catch (caught) {
      fail(caught);
    }
  });

  return {
    form,
    isEdit,
    isCancelled: appointment?.status === 'cancelled',
    patientName: appointment?.patientName ?? '',
    virtualMeeting:
      appointment && appointment.modality === 'virtual' && appointment.status === 'scheduled'
        ? { patientId: appointment.patientId, appointmentId: appointment.id }
        : null,
    patientSearch,
    setPatientSearch,
    patientOptions,
    typeOptions: toOptions(APPOINTMENT_TYPES, typeLabel),
    modalityOptions: toOptions(MODALITIES, modalityLabel),
    error,
    isSubmitting: scheduling.isLoading || rescheduling.isLoading || cancelling.isLoading,
    submit,
    isConfirmingCancel,
    requestCancel: () => setConfirmingCancel(true),
    abortCancel: () => setConfirmingCancel(false),
    confirmCancel: async () => {
      if (!appointmentId) {
        return;
      }
      try {
        await cancel({ id: appointmentId }).unwrap();
        feedback.success(t('agenda.cancelledToast'));
        onDone();
      } catch (caught) {
        fail(caught);
      } finally {
        setConfirmingCancel(false);
      }
    },
  };
}
