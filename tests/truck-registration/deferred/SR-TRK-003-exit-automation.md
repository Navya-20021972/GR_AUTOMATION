# Deferred Draft: TRK_TC_003 / SR-TRK-003

This is the saved implementation draft for the Exit / Return Time case. It is intentionally stored as Markdown, not a Playwright spec, so it will not be discovered or run. To resume this case, move the page-object methods into `pages/TruckRegistrationPage.ts` and the test into `tests/truck-registration/01-registration.spec.ts`, then revalidate against the current fixture and application behavior.

## Page-object methods

Add these methods to `TruckRegistrationPage`:

```ts
async markTruckExited(truckNo: string) {
  await this.openDashboard();
  const table = this.page.locator('table.table-bordered.table-striped');
  await expect(table.getByText(truckNo, { exact: true })).toBeVisible({ timeout: 20000 });
  const row = table.locator('tbody > tr').filter({ hasText: truckNo });
  await expect(row).toHaveCount(1);

  const entryNoHeader = table.locator('thead th').filter({ hasText: 'Entry No.' });
  const truckNoHeader = table.locator('thead th').filter({ hasText: 'Truck No.' });
  await expect(entryNoHeader).toHaveCount(1);
  await expect(truckNoHeader).toHaveCount(1);
  const entryNoIndex = await entryNoHeader.evaluate(header => (header as HTMLTableCellElement).cellIndex);
  const truckNoIndex = await truckNoHeader.evaluate(header => (header as HTMLTableCellElement).cellIndex);
  const cells = row.locator(':scope > td');
  const entryNo = (await cells.nth(entryNoIndex).innerText()).trim();
  if (!entryNo) {
    throw new Error(`Could not read the entry number for truck ${truckNo}.`);
  }

  await cells.nth(truckNoIndex).click();
  const exitAction = this.page.locator(`#btnTruckExit_${entryNo}`);
  await expect(exitAction).toBeVisible();
  await exitAction.click();

  const exitConfirmation = this.page.locator(`#divTruckExitTemplate${entryNo}`);
  await expect(
    exitConfirmation.getByText(
      'Unloading is not started for the truck, Do you still want to mark it as exit?',
      { exact: true }
    )
  ).toBeVisible();
  const exitUpdate = this.page.waitForResponse(response =>
    response.url().includes('/UpdateTruckExist')
  );
  await exitConfirmation.getByRole('button', { name: 'Confirm', exact: true }).click();
  const response = await exitUpdate;
  if (!response.ok()) {
    throw new Error(`Truck Exit request failed with HTTP ${response.status()}.`);
  }

  const result = await response.json() as { d?: { ErrorCode?: number; ErrorMessage?: string } };
  if (result.d?.ErrorCode !== 1) {
    throw new Error(`Truck Exit was not completed: ${result.d?.ErrorMessage ?? 'unknown application response'}`);
  }

  await this.page.reload();
  await expect(this.page.getByRole('button', { name: 'Add New Truck' })).toBeVisible();
}

async expectTruckExited(truckNo: string) {
  const table = this.page.locator('table.table-bordered.table-striped');
  const row = table.locator('tbody > tr').filter({ hasText: truckNo });
  await expect(row).toHaveCount(1);
  await expect(row.locator(':scope > td').first().locator('.td-bar-status')).toHaveClass(/out/);

  const returnTimeHeader = table.locator('thead th').filter({ hasText: 'Return Time' });
  await expect(returnTimeHeader).toHaveCount(1);
  const returnTimeIndex = await returnTimeHeader.evaluate(header => (header as HTMLTableCellElement).cellIndex);
  await expect(row.locator(':scope > td').nth(returnTimeIndex)).not.toBeEmpty();
}
```

## Playwright test

Add this test to the `Truck Registration` describe block:

```ts
test('SR-TRK-003 [Smoke] Verify Return Time is updated after a truck is marked Exit', async ({ page }) => {
  const trk = new TruckRegistrationPage(page);
  const truck = newTruck();

  await trk.registerTruck(truck);
  await trk.markArrived();
  await trk.completeTruckSurveyWithDefaultAnswers();
  await trk.assignDockingStation();
  await trk.markTruckExited(truck.truckNo);
  await trk.expectTruckExited(truck.truckNo);
});
```
