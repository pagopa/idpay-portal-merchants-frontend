import { ThemeProvider } from '@mui/material';
import { theme } from '@pagopa/mui-italia/theme';
import { fireEvent, render, screen } from '@testing-library/react';
import { useHistory, useLocation } from 'react-router-dom';
import useScopedTranslation from '../../../hooks/useScopedTranslation';
import TransactionUpdateStatus from '../TransactionUpdateStatus';

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useHistory: jest.fn(),
  useLocation: jest.fn(),
}));

jest.mock('../../../hooks/useScopedTranslation', () => jest.fn());

const mockUseHistory = useHistory as jest.Mock;
const mockUseLocation = useLocation as jest.Mock;
const mockUseScopedTranslation = useScopedTranslation as jest.Mock;

const renderPage = () =>
  render(
    <ThemeProvider theme={theme}>
      <TransactionUpdateStatus />
    </ThemeProvider>
  );

describe('TransactionUpdateStatus', () => {
  const historyMock = { goBack: jest.fn() };

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseHistory.mockReturnValue(historyMock);
    mockUseScopedTranslation.mockReturnValue({
      t: (key: string) => key,
    });
  });

  it('shows the confirmation and returns to the previous list', () => {
    mockUseLocation.mockReturnValue({
      state: {
        documentNumber: '14/ABC-2024',
      },
    });

    renderPage();

    expect(screen.getByText('transactionUpdateStatus.title')).toBeInTheDocument();
    expect(screen.getByText('transactionUpdateStatus.description')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'transactionUpdateStatus.returnToList' }));

    expect(historyMock.goBack).toHaveBeenCalledTimes(1);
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
