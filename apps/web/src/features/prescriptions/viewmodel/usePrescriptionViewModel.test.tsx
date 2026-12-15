import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  useGetCurrentProfessionalQuery,
  useGetLogoQuery,
  useGetPatientQuery,
} from '@/model/api/generated/mentoraApi';
import { usePrescriptionViewModel } from './usePrescriptionViewModel';

vi.mock('@/model/api/generated/mentoraApi', () => ({
  useGetPatientQuery: vi.fn(),
  useGetCurrentProfessionalQuery: vi.fn(),
  useGetLogoQuery: vi.fn(),
}));

const session = {
  professional: {
    firstName: 'Laura',
    lastName: 'Gómez',
    fullName: 'Laura Gómez',
    email: 'laura@example.com',
    phone: '11 5555 0100',
    specialty: 'Psychiatry',
    licenseNumber: 'MN-1234',
    offices: [],
  },
};

const wrapper = ({ children }: { children: ReactNode }) => (
  <MemoryRouter initialEntries={['/patients/p1/prescription']}>
    <Routes>
      <Route path="/patients/:patientId/prescription" element={children} />
    </Routes>
  </MemoryRouter>
);

describe('usePrescriptionViewModel', () => {
  beforeEach(() => {
    vi.mocked(useGetCurrentProfessionalQuery).mockReturnValue({
      data: session,
      isLoading: false,
    } as never);
    vi.mocked(useGetLogoQuery).mockReturnValue({ data: undefined, isLoading: false } as never);
  });

  it('blocks printing and reports the error when the patient cannot be loaded', () => {
    vi.mocked(useGetPatientQuery).mockReturnValue({
      data: undefined,
      isLoading: false,
      error: { status: 404, data: { error: { code: 'NOT_FOUND', message: 'Not found' } } },
    } as never);
    const { result } = renderHook(() => usePrescriptionViewModel(), { wrapper });

    act(() => result.current.setContent('Sertraline 50 mg'));

    expect(result.current.error).not.toBeNull();
    expect(result.current.canGenerate).toBe(false);
  });

  it('allows printing once the patient is loaded and there is content', () => {
    vi.mocked(useGetPatientQuery).mockReturnValue({
      data: { fullName: 'Ana Romero', dni: '30111222', healthInsurance: null, memberNumber: null },
      isLoading: false,
    } as never);
    const { result } = renderHook(() => usePrescriptionViewModel(), { wrapper });

    expect(result.current.canGenerate).toBe(false);
    act(() => result.current.setContent('Sertraline 50 mg'));

    expect(result.current.error).toBeNull();
    expect(result.current.canGenerate).toBe(true);
    expect(result.current.patientDetail).toBe('DNI 30.111.222');
  });
});
