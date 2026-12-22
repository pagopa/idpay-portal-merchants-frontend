import { RewardBatchDTO } from '../api/generated/merchants/data-contracts';
import { ENV } from './env';

const IS_DEVELOP = process.env.NODE_ENV === 'development';
const IS_PROD = ENV.ENV === 'PROD';

export const testToken = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJpYXQiOjE3OTc5MjY5MjcsImV4cCI6MTc5Nzk1NTcyNywiYXVkIjoiaWRwYXkubWVyY2hhbnQud2VsZmFyZS5wYWdvcGEuaXQiLCJpc3MiOiJodHRwczovL2FwaS1pby5kZXYuY3N0YXIucGFnb3BhLml0IiwidWlkIjoiMmY5ZDk3MGQtMzFmYi00MzkzLTg3MjEtMmNhOTIxYmIyYmJjIiwibmFtZSI6ImVzZXJjZW50ZSIsImZhbWlseV9uYW1lIjoidGVzdCIsImVtYWlsIjoiZXNlcmNlbnRlVGVzdEB0ZXN0LmVtYWlsLml0IiwiYWNxdWlyZXJfaWQiOiJQQUdPUEEiLCJtZXJjaGFudF9pZCI6IjNhNjAyYjE3LWFjMWMtMzAyOS05ZTc4LTBhNGJiYjg2OTNkNCIsIm9yZ19pZCI6IjJiNDhiZjk2LWZkNzQtNDc3ZS1hNzBhLTI4NmI0MTBmMDIwYSIsIm9yZ19mYyI6IjMzNDQ0NDMzNDg4Iiwib3JnX3ZhdCI6IjMzNDQ0NDMzNDg4Iiwib3JnX25hbWUiOiJFc2VyY2VudGUgZGkgdGVzdCBJZFBheSIsIm9yZ19wYXJ0eV9yb2xlIjoiTUFOQUdFUiIsIm9yZ19yb2xlIjoiYWRtaW4iLCJzY29wZSI6InRyYW5zYWN0aW9uOmludm9pY2VsaWZlY3ljbGU6ZnVsbCJ9.ZpdINdenlcc8I4Yb60xyAYcv4VcCekUYVjhRPBnYmQtheBcxhU71mTabcVB6xWbM9T-qSFWNFIlmo69YcS6yduJG2fccRQMhEkJN-EW13uMYoUghOdRdHmpAvubEKfgEtsg49VdpIem9IUCJxAEJEf9KdV_19aNLiYhwtmQrwie43PK2X8NaKl8h_FdeGGzqiXVMBSOtiBx1vggAdgctiKwxKFJliOMKiuGi6PHr2n38p1Zr9s_EAfzGPvYeUBATiQsZ4ZHxKeeEf-zRxfQ7sN2naku-OCClY2v1KQ1QRD4o-llTR4iWJOWfmubuEqyfmvcM0vwPv_YczxZ3wzwHyQ';

export const DEBUG_CONSOLE = false;
export const MOCK_USER = IS_DEVELOP;
export const LOG_REDUX_ACTIONS = IS_DEVELOP;
export const IS_ACTION_DISABLED = IS_PROD;

export const LOADING_TASK_LOGIN_CHECK = 'LOGIN_CHECK';
export const LOADING_TASK_SEARCH_PARTIES = 'SEARCH_PARTIES';
export const LOADING_TASK_SEARCH_PARTY = 'SEARCH_PARTY';
export const LOADING_TASK_SEARCH_PRODUCTS = 'SEARCH_PRODUCTS';

export const MISSING_DATA_PLACEHOLDER = '-';
export const MISSING_EURO_PLACEHOLDER = '0,00 €';

export const ELEMENT_PER_PAGE = [10, 25, 50, 100];

export const ASSOCIATION_SUCCESS_ALERT_TIMEOUT = 6000;

export const enum POS_UPDATE {
  Csv = 'csv',
  Manual = 'manual',
}
export const enum POS_TYPE {
  Online = 'ONLINE',
  Physical = 'PHYSICAL',
}

export const PAGINATION_SIZE = 10;

export const MANDATORY_FIELD = 'Il campo è obbligatorio';

type RewardBatchStatus = RewardBatchDTO['status'];

export const ENABLED_DOWNLOAD_STATUSES: Array<RewardBatchStatus> = [
  'APPROVED',
  'PENDING_REFUND',
  'REFUNDED',
  'NOT_REFUNDED',
];

export const enum TYPE_TEXT {
  Text = 'text',
  Currency = 'manual',
}

export const MIN_START_DATE = '2025-11-18';
