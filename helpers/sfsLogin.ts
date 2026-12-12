import { Page, expect } from '@playwright/test';
import { requiredEnv } from './requiredEnv';

// Same login steps and locators as putaway.spec.ts, moved into one reusable function.
export async function loginToSfs(page: Page) {
  await page.goto(requiredEnv('SFS_BASE_URL'));
  await page.locator('#ContentPlaceHolder_userNameTextBox').fill(requiredEnv('SFS_USERNAME'));
  await page.locator('#ContentPlaceHolder_passwordTextbox').fill(requiredEnv('SFS_PASSWORD'));
  await page.locator('#ContentPlaceHolder_loginButton').click();
  await expect(page.locator('body')).toContainText('Manufacture');
}
