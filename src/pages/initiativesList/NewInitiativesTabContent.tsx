import type React from 'react';
import { useState } from 'react';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  Typography,
} from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ErrorOutlineOutlinedIcon from '@mui/icons-material/ErrorOutlineOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { theme } from '@pagopa/mui-italia/theme';
import { TFunction } from 'i18next';
import useScopedTranslation from '../../hooks/useScopedTranslation';
import DialogComponent from '../../components/Dialog/DialogComponent';
import { InitiativeResponse } from '../../api/generated/merchants/data-contracts';
import { Data, EnhancedTableProps } from './helpers';

type notOnboardableModalProps = {
  isOpen: boolean;
  descriptionKey: string;
}

type Props = {
  isLoading: boolean;
  isError: boolean;
  initiatives: Array<InitiativeResponse>;
  order: EnhancedTableProps['order'];
  orderBy: EnhancedTableProps['orderBy'];
  onRequestSort: EnhancedTableProps['onRequestSort'];
  onAdhere: (initiative: { initiativeId: string; initiativeName: string }) => void;
  isAdhereDisabled?: boolean;
};

const statusChipMap: Record<string, (t: TFunction<"translation", undefined>) => React.JSX.Element> = {
  notOnboarded: (t) => <Chip
    sx={{ fontSize: '14px' }}
    label={t('enums.initiativeStatus.notOnboarded')}
    color="info"
  />,
  blacklisted: (t) => <Chip
    sx={{ fontSize: '14px' }}
    label={t('enums.initiativeStatus.blacklisted')}
    color="error"
  />
};

function NewInitiativesTableHead(props: EnhancedTableProps) {
  const { order, orderBy, onRequestSort } = props;
  const { t } = useScopedTranslation();
  const createSortHandler = (property: keyof Data) => (event: React.MouseEvent<unknown>) => {
    onRequestSort(event, property);
  };

  const columns: Array<{
    id: Extract<keyof Data, 'initiativeName' | 'organizationName' | 'onboardStatus'>;
    label: string;
    isSortable?: boolean
  }> = [
      {
        id: 'initiativeName',
        label: t('pages.initiativesList.initiativeName'),
        isSortable: true
      },
      {
        id: 'organizationName',
        label: t('pages.initiativesList.organizationName'),
        isSortable: true
      },
      {
        id: 'onboardStatus',
        label: t('commons.status'),
      },
    ];

  return (
    <TableHead sx={{ backgroundColor: '#E8EBF1' }}>
      <TableRow>
        {columns.map(({ id, label, isSortable }) => {
          const isActive = orderBy === id;

          return (
            <TableCell align="left" padding="normal" sortDirection={isActive ? order : false} key={id}>
              {
                isSortable ?
                  <TableSortLabel
                    active={isActive}
                    direction={isActive ? order : 'asc'}
                    onClick={createSortHandler(id)}
                  >
                    {label}
                    {isActive ? (
                      <Box component="span" sx={{ ...visuallyHidden }}>
                        {order === 'desc' ? 'sorted descending' : 'sorted ascending'}
                      </Box>
                    ) : null}
                  </TableSortLabel> :
                  label
              }
            </TableCell>
          );
        })}
        <TableCell align="right" padding="normal" />
      </TableRow>
    </TableHead>
  );
}

const NewInitiativesTabContent = ({
  isLoading,
  isError,
  initiatives,
  order,
  orderBy,
  onRequestSort,
  onAdhere,
  isAdhereDisabled = false,
}: Props) => {
  const { t } = useScopedTranslation();
  const [notOnboardableModal, setNotOnboardableModal] = useState<notOnboardableModalProps>({
    isOpen: false,
    descriptionKey: 'description'
  });

  return (
    <Paper
      sx={{
        display: 'flex',
        p: 1,
        flexDirection: 'column',
        alignItems: 'flex-end',
        alignSelf: 'stretch',
        width: '100%',
        backgroundColor: '#E8EBF1',
      }}
    >
      {isLoading ? (
        <Box
          sx={{
            backgroundColor: 'white',
            border: '1px solid #D7DDE8',
            p: 3,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1,
            width: '100%',
          }}
        >
          <CircularProgress size={24} />
          <Typography variant="h6" color="text.secondary" sx={{ fontSize: '1rem !important' }}>
            {t('pages.initiativesList.newInitiativesLoadingTitle')}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            textAlign="center"
            sx={{ fontSize: '0.875rem' }}
          >
            {t('pages.initiativesList.newInitiativesLoadingSubtitle')}
          </Typography>
        </Box>
      ) : isError ? (
        <Paper
          sx={{
            my: 2,
            p: 3,
            width: '100%',
            textAlign: 'center',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'none',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <ErrorOutlineOutlinedIcon fontVariant="h5" color="disabled" />
            <Typography
              variant="body2"
              textAlign="center"
              sx={{ fontSize: '1rem !important', width: '100%' }}
            >
              {t('pages.initiativesList.newInitiativesErrorTitle')}
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              textAlign="center"
              sx={{ fontSize: '0.875rem', width: '100%' }}
            >
              {t('pages.initiativesList.newInitiativesErrorSubtitle')}
            </Typography>
          </Box>
        </Paper>
      ) : (
        <TableContainer sx={{ backgroundColor: 'white' }}>
          {initiatives.length > 0 ? (
            <Table sx={{ minWidth: 750 }} aria-labelledby="tableTitle-new-initiatives">
              <NewInitiativesTableHead
                order={order}
                orderBy={orderBy}
                onRequestSort={onRequestSort}
              />
              <TableBody sx={{ backgroundColor: 'white' }}>
                {initiatives.map((row, index) => {
                  const labelId = `new-initiatives-row-${index}`;
                  return (
                    <TableRow tabIndex={-1} key={row.initiativeId}>
                      <TableCell id={labelId} scope="row">
                        <Box
                          component="button"
                          type="button"
                          fontWeight={theme.typography.fontWeightMedium}
                          sx={{
                            fontSize: '1em',
                            textAlign: 'left',
                            background: 'none',
                            border: 'none',
                            padding: 0,
                          }}
                        >
                          {row.initiativeName}
                        </Box>
                      </TableCell>
                      <TableCell>{row.organizationName?.trim() ? row.organizationName : '-'}</TableCell>
                      <TableCell>{row?.blacklisted ? statusChipMap.blacklisted(t) : statusChipMap.notOnboarded(t)}</TableCell>
                      <TableCell align="right">
                        {row.onboardStatus === 'ONBOARDABLE' ? (
                          <Box
                            aria-label={t('pages.initiativesList.actions.adhere')}
                            component="button"
                            type="button"
                            disabled={isAdhereDisabled}
                            sx={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 0.5,
                              color: 'primary.main',
                              background: 'none',
                              border: 'none',
                              cursor: isAdhereDisabled ? 'not-allowed' : 'pointer',
                              fontWeight: 600,
                              fontSize: '1em',
                              p: 0,
                              opacity: isAdhereDisabled ? 0.5 : 1,
                            }}
                            onClick={() =>
                              onAdhere({
                                initiativeId: row.initiativeId || '',
                                initiativeName: row.initiativeName || '',
                              })
                            }
                          >
                            {t('pages.initiativesList.actions.adhere')}
                            <ArrowForwardIcon sx={{ fontSize: '1.1rem' }} />
                          </Box>
                        ) : (
                          <button
                            aria-label='info'
                            type="button"
                            onClick={() => setNotOnboardableModal({
                              isOpen: true,
                              descriptionKey: row?.blacklisted ? 'blacklistDescription' : 'description'
                            })}
                            data-testid="not-onboardable-info-btn"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              background: 'none',
                              border: 'none',
                              cursor: 'pointer',
                              padding: 0,
                            }}
                          >
                            <InfoOutlinedIcon color="primary" sx={{ fontSize: '1.1rem' }} />
                          </button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <Paper
              sx={{
                my: 2,
                p: 3,
                textAlign: 'center',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: 'none',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                <ErrorOutlineOutlinedIcon fontVariant="h5" color="disabled" />
                <Typography variant="body2" sx={{ fontSize: '1rem !important' }}>
                  {t('pages.initiativesList.emptyList')}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  textAlign="center"
                  sx={{ fontSize: '0.875rem' }}
                >
                  {t('pages.initiativesList.newInitiativesEmptySubtitle')}
                </Typography>
              </Box>
            </Paper>
          )}
        </TableContainer>
      )}

      <DialogComponent
        open={notOnboardableModal.isOpen}
        titleId="not-onboardable-dialog-title"
        title={t('pages.initiativesList.notOnboardableModal.title')}
        description={t(`pages.initiativesList.notOnboardableModal.${notOnboardableModal.descriptionKey}`)}
        closeLabel={t('actions.okClose')}
        onClose={() => setNotOnboardableModal(prev => ({ ...prev, isOpen: false }))}
        dataTestId="not-onboardable-modal"
        actions={
          <Button
            variant="contained"
            onClick={() => setNotOnboardableModal(prev => ({ ...prev, isOpen: false }))}
            data-testid="not-onboardable-modal-close-btn"
          >
            {t('actions.okClose')}
          </Button>
        }
      />
    </Paper>
  );
};

export default NewInitiativesTabContent;
