
import { test, expect } from '@playwright/test';

test('Login to Vegam SFS and open Manufacture page', async ({ page }) => {

  // 1. Open Vegam SFS login page
  await page.goto('http://192.168.2.203:8081/iPAS/login.aspx');

  // 2. Enter username
  await page.locator('#ContentPlaceHolder_userNameTextBox')
    .fill(process.env.SFS_USERNAME!);

  // 3. Enter password
  await page.locator('#ContentPlaceHolder_passwordTextbox')
    .fill(process.env.SFS_PASSWORD!);

  // 4. Click Login
  await page.locator('#ContentPlaceHolder_loginButton').click();

  // 5. Verify Manufacture page
  await expect(page.locator('body')).toContainText('Manufacture');

  // 6. Navigate to Stock Receipt
  await page.locator('#lnkStockReceipt').click();

  // 7. Open Pallets Pending Put Away
  await page.getByText('Pallets Pending Put Away', { exact: true }).click();

  await expect(page.locator('body'))
    .toContainText('Pallets Pending Put Away');

  // 8. Capture the latest pallet label
  const palletLabel = await page.locator('table tbody tr')
    .first().locator('td').nth(1).innerText();

  console.log('Latest pallet label:', palletLabel);

  // 9. Return to Stock Receipt
  await page.goBack();

  // 10. Open GR Mobile
  await page.getByText('GR Mobile', { exact: true }).click();

  // 11. Select Stock Put Away
  await page.getByText('Stock Put Away', { exact: true }).click();
  
// Select the standard Stock Put Away option
await page.locator('h4[data-bind="html: htmlStockPutAway"]').click();

// Wait for the next screen to load
await page.waitForTimeout(2000);
 

});
