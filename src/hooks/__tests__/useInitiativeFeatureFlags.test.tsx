import { renderHook } from '@testing-library/react-hooks';
import useScopedTranslation from '../useScopedTranslation';
import { useInitiativeFeatureFlags } from '../useInitiativeFeatureFlags';

jest.mock('../useScopedTranslation', () => ({
  __esModule: true,
  default: jest.fn(),
}));

const mockUseScopedTranslation = useScopedTranslation as jest.Mock;

describe('useInitiativeFeatureFlags', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('resolves showRevokedStatus as true when initiative config returns true', () => {
    mockUseScopedTranslation.mockReturnValue({
      t: () => true,
    });

    const { result } = renderHook(() => useInitiativeFeatureFlags());

    expect(result.current.showRevokedStatus).toBe(true);
    expect(mockUseScopedTranslation).toHaveBeenCalledWith({ fileName: 'config' });
  });

  it('resolves showRevokedStatus as false when initiative config returns false', () => {
    mockUseScopedTranslation.mockReturnValue({
      t: () => false,
    });

    const { result } = renderHook(() => useInitiativeFeatureFlags());

    expect(result.current.showRevokedStatus).toBe(false);
  });

  it('falls back to false when initiative config key is missing', () => {
    mockUseScopedTranslation.mockReturnValue({
      t: () => 'features.showRevokedStatus',
    });

    const { result } = renderHook(() => useInitiativeFeatureFlags());

    expect(result.current.showRevokedStatus).toBe(false);
  });

  it('resolves showRevokedStatus from string values', () => {
    mockUseScopedTranslation.mockReturnValue({
      t: () => 'TRUE',
    });

    const { result } = renderHook(() => useInitiativeFeatureFlags());

    expect(result.current.showRevokedStatus).toBe(true);
  });

  it('falls back to false when config returns a non-boolean/non-string value', () => {
    mockUseScopedTranslation.mockReturnValue({
      t: () => 1,
    });

    const { result } = renderHook(() => useInitiativeFeatureFlags());

    expect(result.current.showRevokedStatus).toBe(false);
  });
});

