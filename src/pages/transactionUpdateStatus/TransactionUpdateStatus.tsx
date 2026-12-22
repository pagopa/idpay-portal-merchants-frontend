import { Box, Button, Typography } from '@mui/material';
import { IllusMISync } from '@pagopa/mui-italia';
import { useHistory, useLocation } from 'react-router-dom';
import useScopedTranslation from '../../hooks/useScopedTranslation';

type TransactionUpdateStatusState = {
  documentNumber?: string;
};

const TransactionUpdateStatus = () => {
  const history = useHistory();
  const location = useLocation<TransactionUpdateStatusState>();
  const { t } = useScopedTranslation();

  return (
    <Box
      sx={{
        alignItems: 'center',
        display: 'flex',
        justifyContent: 'center',
        // Cancels the Layout's top (16px) and bottom (128px) padding so the content is centered
        // between header and footer.
        mb: -16,
        mt: -2,
        px: 2,
        textAlign: 'center',
      }}
    >
      <Box sx={{ maxWidth: 360 }}>
        {/* The artwork fills 90 of the 120 viewBox units: 56px renders a 42px square. */}
        <Box sx={{ height: 42, mb: '31px', mx: 'auto', width: 42 }}>
          <Box sx={{ height: 56, m: '-7px', width: 56 }}>
            <IllusMISync size={56} />
          </Box>
        </Box>
        <Typography
          variant="h4"
          sx={{ fontSize: '32px', fontWeight: 700, lineHeight: '44px', mb: 1 }}
        >
          {t('transactionUpdateStatus.title')}
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={1}>
          {t('transactionUpdateStatus.description', {
            documentNumber: location.state?.documentNumber ?? '',
          })}
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={3}>
          {t('transactionUpdateStatus.refreshHint')}
        </Typography>
        <Button variant="contained" onClick={() => history.goBack()}>
          {t('transactionUpdateStatus.returnToList')}
        </Button>
      </Box>
    </Box>
  );
};

export default TransactionUpdateStatus;
