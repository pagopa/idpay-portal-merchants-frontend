import {
  storageTokenOps,
  storageUserOps,
} from '@pagopa/selfcare-common-frontend/lib/utils/storage';

const LEGACY_BRIDGE_KEY_PREFIX = 'idpay:merchant-transaction-state-bridge:';

/**
 * Performs local cleanup before redirecting to external logout.
 *
 * Goal: avoid leaking previous-session data (RTK Query cache, redux slices, session storage)
 * when the user comes back to the app after logout/login.
 *
 * Note: keep this function synchronous/best-effort. Logout redirect should always happen.
 */
export const cleanupOnLogout = () => {
  // 1) Auth/session storages used by selfcare-common-frontend
  try {
    storageTokenOps.delete();
  } catch (_) {
    // ignore
  }
  try {
    storageUserOps.delete();
  } catch (_) {
    // ignore
  }

  // 2) App-specific sessionStorage keys
  try {
    sessionStorage.removeItem('storesPagination');
  } catch (_) {
    // ignore
  }

  // Remove records persisted by previous versions that used the transaction-state bridge.
  try {
    Array.from({ length: sessionStorage.length }, (_, index) => sessionStorage.key(index))
      .filter((key): key is string => Boolean(key?.startsWith(LEGACY_BRIDGE_KEY_PREFIX)))
      .forEach((key) => sessionStorage.removeItem(key));
  } catch (_) {
    // ignore
  }
};
