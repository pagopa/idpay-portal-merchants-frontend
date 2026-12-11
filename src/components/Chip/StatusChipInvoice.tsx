import React from 'react';
import { MISSING_DATA_PLACEHOLDER } from '../../utils/constants';
import { RewardBatchTrxStatus } from '../../api/generated/merchants/data-contracts';
import CustomChip, { Props as CustomChipProps } from './CustomChip';

type StatusChipProps = {
  status: RewardBatchTrxStatus;
  showRevokedStatus?: boolean;
};

const statusMap: Record<
  RewardBatchTrxStatus,
  {
    label: string;
    color: string;
    textColor?: string;
    variantChip: NonNullable<CustomChipProps['variantChip']>;
  }
> = {
  [RewardBatchTrxStatus.TO_CHECK]: { label: 'Da esaminare', color: '#EEEEEE', variantChip: 'filled' },
  [RewardBatchTrxStatus.CONSULTABLE]: { label: 'Consultabile', color: '#EEEEEE', variantChip: 'filled' },
  [RewardBatchTrxStatus.SUSPENDED]: { label: 'Da controllare', color: '#FFF5DA', variantChip: 'filled' },
  [RewardBatchTrxStatus.APPROVED]: {
    label: 'Approvata',
    color: '#E1F5FE',
    textColor: '#215C76',
    variantChip:'filled'
  },
  [RewardBatchTrxStatus.REJECTED]: {
    label: 'Esclusa',
    color: '#FFE0E0',
    textColor: '#761F1F',
    variantChip:'filled'
  },
  [RewardBatchTrxStatus.REVOKED]: {
    label: 'Decaduta',
    color: '#FFFFFF',
    textColor: '#17324D',
    variantChip: 'outlined',
  },
};

const StatusChipInvoice: React.FC<StatusChipProps> = ({ status, showRevokedStatus = false }) => {
  const isRevokedHidden = status === RewardBatchTrxStatus.REVOKED && !showRevokedStatus;

  const chipItem = isRevokedHidden
    ? {
        label: MISSING_DATA_PLACEHOLDER,
        color: '#E0E0E0',
        variantChip: 'filled' as const,
      }
    : statusMap[status] || { label: status, color: '#E0E0E0', variantChip: 'filled' as const };

  return (
    <CustomChip
      label={chipItem.label}
      colorChip={chipItem.color}
      sizeChip="small"
      textColorChip={chipItem.textColor}
      variantChip={chipItem.variantChip}
    />
  );
};

export default StatusChipInvoice;
