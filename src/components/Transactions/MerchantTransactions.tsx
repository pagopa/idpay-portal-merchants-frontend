import {
  Box,
  CircularProgress,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import Grid from '@mui/material/GridLegacy';
import { useCallback, useEffect, useState } from 'react';
import { theme } from '@pagopa/mui-italia/theme';
import { useFormik } from 'formik';
import { GridColDef, GridSortModel } from '@mui/x-data-grid';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { PAGINATION_SIZE } from '../../utils/constants';
import { browserConsole } from '../../utils/consoleLogger';
import EmptyList from '../../pages/components/EmptyList';
import FiltersForm from '../../pages/initiativeDiscounts/FiltersForm';
import CustomChip from '../Chip/CustomChip';
import { PointOfSaleTransactionProcessedDTO } from '../../api/generated/merchants/data-contracts';
import { useAlert } from '../../hooks/useAlert';
import useScopedTranslation from '../../hooks/useScopedTranslation';
import useInitiativeFeatureFlags from '../../hooks/useInitiativeFeatureFlags';
import { getInitiativeProductLabel } from '../../utils/initiativeProductLabel';
import { trackAnalyticsInputChange } from '../../services/analyticsService';
import TransactionDataTable from './TransactionDataTable';
import TransactionDetail from './TransactionDetail';
import getStatus from './useStatus';
import getDetailFieldList from './useDetailList';
import CurrencyColumn from './CurrencyColumn';

interface MerchantTransactionsProps {
  transactions: Array<PointOfSaleTransactionProcessedDTO>;
  handleFiltersApplied: (filters: any) => void;
  handleFiltersReset: () => void;
  handleSortChange?: (sortModel: GridSortModel) => void;
  sortModel: GridSortModel;
  handlePaginationPageChange?: (page: number) => void;
  paginationModel?: any;
  dataTableIsLoading?: boolean;
}

const MerchantTransactions = ({
  transactions,
  handleFiltersApplied,
  handleFiltersReset,
  handleSortChange,
  sortModel,
  handlePaginationPageChange,
  paginationModel,
  dataTableIsLoading,
}: MerchantTransactionsProps) => {
  const { alert, setAlert } = useAlert();
  const { t, initiativeNamespace } = useScopedTranslation();
  const { showRevokedStatus } = useInitiativeFeatureFlags();
  const [rows, setRows] = useState<Array<PointOfSaleTransactionProcessedDTO>>([]);
  const [rowDetail, setRowDetail] = useState<Array<PointOfSaleTransactionProcessedDTO>>([]);
  const [drawerOpened, setDrawerOpened] = useState<boolean>(false);
  const [filtersAppliedOnce, setFiltersAppliedOnce] = useState<boolean>(false);
  const [codeError, setCodeError] = useState<Record<string, string>>({
    gtinError: '',
    trxCodeError: '',
  });
  const productLabel = getInitiativeProductLabel(initiativeNamespace);
  const listItemDetail = getDetailFieldList(productLabel);

  const infoStyles = {
    fontWeight: theme.typography.fontWeightRegular,
    fontSize: theme.typography.fontSize,
  };

  useEffect(() => {
    setRows([...transactions]);
  }, [transactions]);

  const formik = useFormik<any>({
    initialValues: {
      fiscalCode: '',
      productGtin: '',
      trxCode: '',
      status: '',
      page: 0,
    },
    onSubmit: (values) => {
      browserConsole.log(values);
    },
  });

  const filterByStatusOptionsList = [
    { value: 'REFUNDED', label: t('enums.discountStatus.refunded') },
    { value: 'CANCELLED', label: t('enums.discountStatus.cancelled') },
    { value: 'REWARDED', label: t('enums.discountStatus.rewarded') },
    { value: 'INVOICED', label: t('enums.discountStatus.invoiced') },
    ...(showRevokedStatus
      ? [
          {
            value: 'REVOKED',
            label: t('enums.discountStatus.revoked', { defaultValue: 'Decaduta' }),
          },
        ]
      : []),
  ];

  const StatusChip = ({ status }: any) => {
    const chipItem = getStatus(status, { showRevokedStatus });
    return (
      <CustomChip
        label={chipItem?.label}
        colorChip={chipItem?.color}
        sizeChip="small"
        textColorChip={chipItem?.textColor}
        variantChip={chipItem.variantChip}
      />
    );
  };

  const buildCurrencyColumn = (field: string, headerNameKey: string): GridColDef => ({
    field,
    headerName: t(headerNameKey),
    flex: 0.5,
    editable: false,
    disableColumnMenu: true,
    sortable: false,
    renderCell: (params: any) => <CurrencyColumn value={params.value / 100} />,
  });

  const columns: Array<GridColDef> = [
    {
      field: 'productName',
      headerName: productLabel,
      flex: 2,
      editable: false,
      disableColumnMenu: true,
      valueGetter: (params) => params.row?.additionalProperties?.productName,
      renderCell: (params: any) => renderCellWithTooltip(params.value, 11),
    },
    {
      field: 'trxChargeDate',
      headerName: t('commons.transactionsTableHeaders.trxChargeDate'),
      flex: 1,
      editable: false,
      disableColumnMenu: true,
      renderCell: (params: any) => renderCellWithTooltip(params.value, 11),
    },
    {
      field: 'fiscalCode',
      headerName: t('commons.transactionsTableHeaders.fiscalCode'),
      flex: 1.2,
      editable: false,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params: any) => renderCellWithTooltip(params.value, 11),
    },
    buildCurrencyColumn(
      'effectiveAmountCents',
      'commons.transactionsTableHeaders.effectiveAmountCents'
    ),
    buildCurrencyColumn('rewardAmountCents', 'commons.transactionsTableHeaders.rewardAmountCents'),
    buildCurrencyColumn(
      'authorizedAmountCents',
      'commons.transactionsTableHeaders.authorizedAmountCents'
    ),
    {
      field: 'status',
      headerName: t('commons.transactionsTableHeaders.status'),
      flex: 1.1,
      editable: false,
      disableColumnMenu: true,
      renderCell: (params: any) => <StatusChip status={params.value} />,
    },
    {
      field: 'actions',
      headerName: '',
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      flex: 0.1,
      renderCell: (params: any) => (
        <Box sx={{ display: 'flex', justifyContent: 'end', alignItems: 'center', width: '100%' }}>
          <IconButton onClick={() => handleListButtonClick(params.row)} size="small">
            <ChevronRightIcon color="primary" fontSize="inherit" />
          </IconButton>
        </Box>
      ),
    },
  ];

  const handleOnFiltersApplied = (filters: any) => {
    browserConsole.log('Callback dopo applicazione filtri', filters);
    setFiltersAppliedOnce(true);
    if (handleFiltersApplied) {
      handleFiltersApplied(filters);
    }
  };

  const handleOnFiltersReset = () => {
    browserConsole.log('Callback dopo reset filtri');
    setFiltersAppliedOnce(false);
    if (handleFiltersReset) {
      handleFiltersReset();
    }
  };

  const handleSortModelChange = async (newSortModel: GridSortModel) => {
    if (handleSortChange) {
      handleSortChange(newSortModel);
    }
  };

  const onPaginationChange = (page: number) => {
    if (handlePaginationPageChange) {
      handlePaginationPageChange(page);
    }
  };

  const handleListButtonClick = (row: any) => {
    setRowDetail(row);
    setDrawerOpened(true);
  };

  const handleToggleDrawer = () => {
    setAlert({ ...alert, isOpen: false });
    setDrawerOpened(false);
  };

  const handleCodeChange = useCallback((event: any, length: number, code: string) => {
    const value = event.target.value;
    const codeMap: Record<string, string> = {
      gtinError: 'GTIN/EAN',
      trxCodeError: 'sconto',
    };

    if (value.includes(' ') || value.length > length) {
      return;
    }

    const alphanumericRegex = /^[a-zA-Z0-9]*$/;

    if (!alphanumericRegex.test(value)) {
      setCodeError((prev) => ({
        ...prev,
        [code]: `Il codice ${codeMap[code]} deve contenere al massimo ${length} caratteri alfanumerici.`,
      }));
      return;
    }

    setCodeError((prev) => ({ ...prev, [code]: '' }));
    formik.handleChange(event);
  }, []);

  const handleSelectChange = useCallback((event: any) => {
    formik.handleChange(event);
    trackAnalyticsInputChange(event.target.name, event.target.value);
  }, []);

  const renderCellWithTooltip = (value: string, tooltipThreshold: number) => (
    <Tooltip title={value && value.length >= tooltipThreshold ? value : ''}>
      <Typography sx={{ ...infoStyles, maxWidth: '100% !important' }} className="ShowDots">
        {value && value !== '' ? value : '-'}
      </Typography>
    </Tooltip>
  );

  return (
    <Box width={'100%'}>
      <FiltersForm
        formik={formik}
        onFiltersApplied={handleOnFiltersApplied}
        onFiltersReset={handleOnFiltersReset}
        filtersAppliedOnce={filtersAppliedOnce}
      >
        <Grid item xs={12} sm={6} md={3} lg={2.5}>
          <FormControl fullWidth size="small">
            <TextField
              label={t('commons.labels.searchByFiscalCode')}
              placeholder={t('commons.labels.searchByFiscalCode')}
              name="fiscalCode"
              aria-label="searchUser"
              role="input"
              InputLabelProps={{ required: false }}
              value={formik.values.fiscalCode}
              onChange={(e) => formik.handleChange(e)}
              size="small"
              data-testid="searchUser-test"
            />
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={6} md={3} lg={2.5}>
          <FormControl fullWidth size="small">
            <TextField
              label={t('commons.labels.searchByGtin')}
              placeholder={t('commons.labels.searchByGtin')}
              name="productGtin"
              aria-label="searchGtin"
              role="input"
              InputLabelProps={{ required: false }}
              value={formik.values.productGtin}
              onChange={(e) => handleCodeChange(e, 14, 'gtinError')}
              onBlur={() => setCodeError((prev) => ({ ...prev, gtinError: '' }))}
              size="small"
              inputProps={{ maxLength: 14 }}
              error={!!codeError.gtinError}
              helperText={codeError.gtinError}
            />
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={6} md={3} lg={2.5}>
          <FormControl fullWidth size="small">
            <TextField
              label={t('commons.labels.searchByTrxCode')}
              placeholder={t('commons.labels.searchByTrxCode')}
              name="trxCode"
              aria-label="searchTrxCode"
              role="input"
              InputLabelProps={{ required: false }}
              value={formik.values.trxCode}
              onChange={(e) => handleCodeChange(e, 8, 'trxCodeError')}
              onBlur={() => setCodeError((prev) => ({ ...prev, trxCodeError: '' }))}
              size="small"
              inputProps={{ maxLength: 8 }}
              error={!!codeError.trxCodeError}
              helperText={codeError.trxCodeError}
            />
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={6} md={3} lg={2.5}>
          <FormControl size="small" fullWidth>
            <InputLabel>{t('commons.status')}</InputLabel>
            <Select
              id="status"
              inputProps={{
                'data-testid': 'filterStatus-select',
              }}
              name="status"
              label={t('commons.status')}
              onChange={handleSelectChange}
              value={formik.values.status}
              sx={{
                height: 44,
                '& .MuiSelect-select': {
                  display: 'flex',
                  alignItems: 'center',
                  paddingTop: 0,
                  paddingBottom: 0,
                  height: '100%',
                },
              }}
            >
              {filterByStatusOptionsList.map((item) => (
                <MenuItem key={item.value} value={item.value}>
                  <StatusChip status={item.value} />
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
      </FiltersForm>
      {dataTableIsLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <CircularProgress />
        </Box>
      )}
      {rows.length > 0 && !dataTableIsLoading && (
        <Box mb={2} sx={{ width: '100%' }}>
          <TransactionDataTable
            rows={rows}
            columns={columns}
            pageSize={PAGINATION_SIZE}
            rowsPerPage={PAGINATION_SIZE}
            handleRowAction={(row: any) => handleListButtonClick(row)}
            onSortModelChange={handleSortModelChange}
            sortModel={sortModel}
            paginationModel={paginationModel}
            onPaginationPageChange={onPaginationChange}
          />
        </Box>
      )}
      {!dataTableIsLoading && rows.length === 0 && (
        <EmptyList message={t('pages.initiativeDiscounts.emptyList')} />
      )}
      <TransactionDetail
        data-testid="detail-drawer"
        isOpen={drawerOpened}
        setIsOpen={handleToggleDrawer}
        title="Dettaglio transazione"
        itemValues={rowDetail}
        listItem={listItemDetail}
        showRevokedStatus={showRevokedStatus}
      />
    </Box>
  );
};

export default MerchantTransactions;
