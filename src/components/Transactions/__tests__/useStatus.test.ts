import getStatus, { getBatchStatus } from '../useStatus';
import { theme } from '@pagopa/mui-italia/theme';
import { MISSING_DATA_PLACEHOLDER } from '../../../utils/constants';

const DEFAULT_STATUS_RESULT = {
  color: theme.palette.action.disabled as string,
  label: MISSING_DATA_PLACEHOLDER,
};

const errorExtraLight = (theme.palette.error as unknown as { extraLight: string }).extraLight;
const successExtraLight = (theme.palette.success as unknown as { extraLight: string }).extraLight;

const statusCases: ReadonlyArray<[string, Record<string, string>]> = [
  ['REWARDED', { color: '#E1F4E1', label: 'Rimborso richiesto', textColor: '#224021' }],
  ['CANCELLED', { color: '#FFE0E0', label: 'Annullato', textColor: '#761F1F' }],
  ['REFUNDED', { color: '#C4DCF5', label: 'Stornato', textColor: '#17324D' }],
  ['INVOICED', { color: '#E1F5FE', label: 'Preso in carico', textColor: '#215C76' }],
  [
    'REVOKED',
    { color: '#FFFFFF', label: 'Decaduta', textColor: '#17324D', variantChip: 'outlined' },
  ],
  ['CAPTURED', { color: errorExtraLight, label: 'Da rimborsare' }],
  ['AUTHORIZED', { color: successExtraLight, label: 'Da autorizzare' }],
  ['CREATED', { color: '#FFF5DA !important', textColor: '#614C15 !important', label: 'Da inviare' }],
  [
    'EVALUATING',
    { color: '#EEEEEE', textColor: '#17324D !important', label: 'Preso in carico' },
  ],
  ['APPROVED', { color: '#E1F4E1', textColor: '#224021', label: 'Rimborso approvato' }],
  ['APPROVING', { color: '#E1F5FE', textColor: '#215C76', label: 'In approvazione' }],
  ['SENT', { color: '#EEEEEE', textColor: '#224021', label: 'Inviato' }],
];

const batchStatusCases: ReadonlyArray<[string, Record<string, string>]> = [
  ['CREATED', { color: '#FFF5DA !important', textColor: '#614C15 !important', label: 'Da inviare' }],
  [
    'EVALUATING',
    { color: '#EEEEEE', textColor: '#17324D !important', label: 'Preso in carico' },
  ],
  ['APPROVING', { color: '#E1F5FE', textColor: '#215C76', label: 'In approvazione' }],
  ['APPROVED', { color: '#E1F4E1', textColor: '#224021', label: 'Rimborso approvato' }],
  ['SENT', { color: '#EEEEEE', textColor: '#224021', label: 'Inviato' }],
  ['REFUNDED', { color: '#DBF9FA', textColor: '#17324D', label: 'Rimborsato' }],
  ['PENDING_REFUND', { color: '#E7ECFC', textColor: '#17324D', label: 'In rimborso' }],
  ['NOT_REFUNDED', { color: '#FFE0E0', textColor: '#761F1F', label: 'Non rimborsato' }],
];

describe('useStatus', () => {
  it.each(statusCases)('returns correct config for %s', (status, expected) => {
    expect(getStatus(status)).toEqual(expected);
  });

  it('returns placeholder config for REVOKED when showRevokedStatus is false', () => {
    expect(getStatus('REVOKED', { showRevokedStatus: false })).toEqual(DEFAULT_STATUS_RESULT);
  });

  it('returns default config for unknown status', () => {
    expect(getStatus('UNKNOWN_STATUS')).toEqual(DEFAULT_STATUS_RESULT);
  });
});

describe('getBatchStatus', () => {
  it.each(batchStatusCases)('returns correct config for %s', (status, expected) => {
    expect(getBatchStatus(status as any)).toEqual(expected);
  });

  it('returns default config for unknown batch status', () => {
    expect(getBatchStatus('UNKNOWN_STATUS' as any)).toEqual(DEFAULT_STATUS_RESULT);
  });
});
