import { expect, Locator, Page, test } from '@playwright/test';

async function readCount(locator: Locator, description: string): Promise<number> {
  const text = (await locator.innerText()).trim();
  const match = text.match(/^[\d,]+$/);
  if (!match) {
    throw new Error(`Expected ${description} to be a number, received "${text}".`);
  }
  return Number(match[0].replace(/,/g, ''));
}

async function readDashboardRecordCount(page: Page): Promise<number> {
  const summary = page.getByText(/Total Records\s*:\s*[\d,]+/);
  const text = await summary.innerText();
  const match = text.match(/Total Records\s*:\s*([\d,]+)/);
  if (!match) {
    throw new Error(`Could not read the dashboard record count from "${text}".`);
  }
  return Number(match[1].replace(/,/g, ''));
}

export async function expectStatusFilterCountsToMatchDashboardRecords(
  page: Page,
  statuses: readonly string[]
) {
  const filters = page.locator('.capsule');
  const table = page.locator('table.table-bordered.table-striped');

  await expect(filters).toHaveCount(statuses.length);
  await expect(table).toBeVisible();

  const filterFor = (status: string) => filters.filter({ hasText: status });
  for (const status of statuses) {
    const filter = filterFor(status);
    await expect(filter).toHaveCount(1);
    await expect(filter.locator('.capsule-left')).toHaveText(status);
    await expect(filter.locator('.capsule-right')).toHaveText(/^\s*[\d,]+\s*$/);
  }

  const allFilter = filterFor('All');
  const allCount = await readCount(allFilter.locator('.capsule-right'), 'All status count');
  await test.step(`Validate All: badge count is ${allCount}`, async () => {
    await expect.poll(() => readDashboardRecordCount(page)).toBe(allCount);
    const actualCount = await readDashboardRecordCount(page);
    console.log(`[SR-TRK-001] All: badge=${allCount}, table Total Records=${actualCount} — PASS`);
  });

  for (const status of statuses.filter(status => status !== 'All')) {
    const filter = filterFor(status);
    const statusCount = await readCount(filter.locator('.capsule-right'), `${status} status count`);

    await test.step(`Validate ${status} filter count`, async () => {
      await filter.click();
      await expect.poll(() => readDashboardRecordCount(page)).toBe(statusCount);
      const actualCount = await readDashboardRecordCount(page);
      console.log(`[SR-TRK-001] ${status}: badge=${statusCount}, table Total Records=${actualCount} — PASS`);

      await filter.click();
      await expect.poll(() => readDashboardRecordCount(page)).toBe(allCount);
      const resetCount = await readDashboardRecordCount(page);
      console.log(`[SR-TRK-001] ${status}: clicked again to reset; expected=${allCount}, actual=${resetCount} — PASS`);
    });
  }
}
