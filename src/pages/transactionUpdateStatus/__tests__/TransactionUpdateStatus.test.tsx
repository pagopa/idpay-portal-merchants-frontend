import { ThemeProvider } from '@mui/material';
import { theme } from '@pagopa/mui-italia/theme';
import { fireEvent, render, screen } from '@testing-library/react';
import { useHistory, useLocation } from 'react-router-dom';
import { useCurrentInitiativeId } from '../../../hooks/useCurrentInitiativeId';
import useScopedTranslation from '../../../hooks/useScopedTranslation';
import TransactionUpdateStatus from '../TransactionUpdateStatus';

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useHistory: jest.fn(),
  useLocation: jest.fn(),
}));

jest.mock('../../../hooks/useScopedTranslation', () => jest.fn());
jest.mock('../../../hooks/useCurrentInitiativeId', () => ({ useCurrentInitiativeId: jest.fn() }));

const mockUseHistory = useHistory as jest.Mock;
const mockUseLocation = useLocation as jest.Mock;
const mockUseScopedTranslation = useScopedTranslation as jest.Mock;
const mockUseCurrentInitiativeId = useCurrentInitiativeId as jest.Mock;

const renderPage = () =>
  render(
    <ThemeProvider theme={theme}>
      <TransactionUpdateStatus />
    </ThemeProvider>
  );

describe('TransactionUpdateStatus', () => {
  const historyMock = { goBack: jest.fn(), replace: jest.fn() };

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseHistory.mockReturnValue(historyMock);
    mockUseCurrentInitiativeId.mockReturnValue({ initiativeId: 'initiative-1' });
    mockUseScopedTranslation.mockReturnValue({
      t: (key: string) => key,
    });
  });

  it('shows the confirmation and returns to the previous list', () => {
    mockUseLocation.mockReturnValue({
      state: {
        documentNumber: '14/ABC-2024',
        canGoBack: true,
      },
    });

    renderPage();

    expect(screen.getByText('transactionUpdateStatus.title')).toBeInTheDocument();
    expect(screen.getByText('transactionUpdateStatus.description')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'transactionUpdateStatus.returnToList' }));

    expect(historyMock.goBack).toHaveBeenCalledTimes(1);
    expect(historyMock.replace).not.toHaveBeenCalled();
  });

  it('falls back to the refund requests list when opened without the upload flow state', () => {
    mockUseLocation.mockReturnValue({ state: undefined });

    renderPage();
    fireEvent.click(screen.getByRole('button', { name: 'transactionUpdateStatus.returnToList' }));

    expect(historyMock.replace).toHaveBeenCalledWith(
      expect.stringContaining('/initiative-1/richieste-di-rimborso')
    );
    expect(historyMock.goBack).not.toHaveBeenCalled();
  });

  it('shows the same confirmation text after a reversal', () => {
    mockUseLocation.mockReturnValue({
      state: {
        documentNumber: 'NC-123',
      },
    });

    renderPage();

    expect(screen.getByText('transactionUpdateStatus.title')).toBeInTheDocument();
    expect(screen.getByText('transactionUpdateStatus.description')).toBeInTheDocument();
  });
});
