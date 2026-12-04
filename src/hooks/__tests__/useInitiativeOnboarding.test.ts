import { act, renderHook } from '@testing-library/react-hooks';
import { useInitiativeOnboarding } from '../useInitiativeOnboarding';
import { putMerchantOnboardingRequest } from '../../services/merchantService';
import { trackAnalyticsEvent } from '../../services/analyticsService';
import { useAlert } from '../useAlert';

jest.mock('../../services/merchantService', () => ({
  putMerchantOnboardingRequest: jest.fn(),
}));

jest.mock('../../services/analyticsService', () => ({
  MIXPANEL_EVENTS: {
    BONUS_ACCEPTANCE_SUCCESS: 'IDPAY_BONUS_ACCEPTANCE_UX_SUCCESS',
    BONUS_ACCEPTANCE_DENIED: 'IDPAY_BONUS_ACCEPTANCE_UX_DENIED',
  },
  trackAnalyticsEvent: jest.fn(),
}));

jest.mock('../useAlert', () => ({
  useAlert: jest.fn(),
}));

jest.mock('../useScopedTranslation', () => ({
  __esModule: true,
  default: () => ({
    t: (key: string, params?: Record<string, string>) =>
      params?.initiativeName ? `${key}:${params.initiativeName}` : key,
  }),
}));

const mockedPutMerchantOnboardingRequest = jest.mocked(putMerchantOnboardingRequest);
const mockedTrackAnalyticsEvent = jest.mocked(trackAnalyticsEvent);
const mockedUseAlert = jest.mocked(useAlert);

describe('useInitiativeOnboarding', () => {
  const initiative = {
    initiativeId: 'initiative-1',
    initiativeName: 'Bonus Test',
  };
  const setAlert = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    mockedUseAlert.mockReturnValue({ setAlert } as any);
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it('opens and closes the onboarding modal', () => {
    const { result } = renderHook(() => useInitiativeOnboarding());

    act(() => {
      result.current.openOnboardingModal(initiative);
    });

    expect(result.current.modalOpen).toBe(true);
    expect(result.current.selectedInitiative).toEqual(initiative);

    act(() => {
      result.current.closeOnboardingModal();
    });

    expect(result.current.modalOpen).toBe(false);
    expect(result.current.selectedInitiative).toEqual(initiative);

    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(result.current.selectedInitiative).toBeNull();
  });

  it('does nothing when confirmOnboarding is called without a selected initiative', async () => {
    const onSuccess = jest.fn();
    const { result } = renderHook(() => useInitiativeOnboarding(onSuccess));

    await act(async () => {
      await result.current.confirmOnboarding();
    });

    expect(mockedPutMerchantOnboardingRequest).not.toHaveBeenCalled();
    expect(onSuccess).not.toHaveBeenCalled();
    expect(setAlert).not.toHaveBeenCalled();
    expect(result.current.isOnboardingLoading).toBe(false);
  });

  it('sets success alert and invokes onSuccess after a successful onboarding', async () => {
    const onSuccess = jest.fn();
    mockedPutMerchantOnboardingRequest.mockResolvedValue({ status: 'APPROVED' } as never);

    const { result } = renderHook(() => useInitiativeOnboarding(onSuccess));

    act(() => {
      result.current.openOnboardingModal(initiative);
    });

    await act(async () => {
      await result.current.confirmOnboarding();
    });

    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(mockedPutMerchantOnboardingRequest).toHaveBeenCalledWith('initiative-1');
    expect(result.current.modalOpen).toBe(false);
    expect(result.current.selectedInitiative).toBeNull();
    expect(result.current.isOnboardingLoading).toBe(false);
    expect(setAlert).toHaveBeenCalledWith({
      isOpen: true,
      severity: 'success',
      title: 'pages.initiativesList.onboarding.successTitle:Bonus Test',
    });
    expect(mockedTrackAnalyticsEvent).toHaveBeenCalledWith('IDPAY_BONUS_ACCEPTANCE_UX_SUCCESS');
    expect(onSuccess).toHaveBeenCalledWith('initiative-1');
  });

  it('sets error alert and tracks denied onboarding when the request fails', async () => {
    mockedPutMerchantOnboardingRequest.mockRejectedValue(new Error('denied'));

    const { result } = renderHook(() => useInitiativeOnboarding());

    act(() => {
      result.current.openOnboardingModal(initiative);
    });

    await act(async () => {
      await result.current.confirmOnboarding();
    });

    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(setAlert).toHaveBeenCalledWith({
      isOpen: true,
      severity: 'error',
      title: 'pages.initiativesList.onboarding.errorTitle',
    });
    expect(result.current.modalOpen).toBe(false);
    expect(result.current.selectedInitiative).toBeNull();
    expect(result.current.isOnboardingLoading).toBe(false);
    expect(mockedTrackAnalyticsEvent).toHaveBeenCalledWith('IDPAY_BONUS_ACCEPTANCE_UX_DENIED');
  });
});