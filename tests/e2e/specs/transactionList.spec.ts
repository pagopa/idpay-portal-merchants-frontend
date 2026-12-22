import { expect, test } from '@playwright/test';
import {
  buildTransaction,
  installLocalAuth,
  installMerchantPortalMocks,
  SHOP_DETAILS_PATH,
} from '../fixtures/merchantPortal';

const openShopDetails = async (page: Parameters<typeof installLocalAuth>[0]): Promise<void> => {
  await page.goto(SHOP_DETAILS_PATH);
  await expect(page.getByRole('heading', { name: 'Lotto gennaio 2026' })).toBeVisible();
};

test.describe('Transaction list', () => {
  test('shows the API invoice data', async ({ page }) => {
    await installLocalAuth(page);
    await installMerchantPortalMocks(page, {
      transactions: [
        buildTransaction({
          transactionRevision: 3,
          invoiceData: {
            docNumber: 'SERVER-003',
            filename: 'server-invoice.pdf',
          },
        }),
      ],
    });

    await openShopDetails(page);

    await expect(page.getByText('server-invoice.pdf')).toBeVisible();
  });

  test('does not persist transaction state in sessionStorage', async ({ page }) => {
    await installLocalAuth(page);
    await installMerchantPortalMocks(page, {
      transactions: [buildTransaction({ transactionRevision: 3 })],
    });

    await openShopDetails(page);

    const bridgeKeys = await page.evaluate(() =>
      Object.keys(sessionStorage).filter((key) => key.includes('transaction-state-bridge'))
    );
    expect(bridgeKeys).toEqual([]);
  });
});
