import { test, expect } from '@playwright/test';
import { loginToSfs } from '../../helpers/sfsLogin';
import { TruckRegistrationPage } from '../../pages/TruckRegistrationPage';
import { multipleGoodsInOrders, newTruck, nonexistentGoodsInOrder } from '../../data/truckRegistration.data';
import { expectStatusFilterCountsToMatchDashboardRecords } from '../../validations/truckRegistrationDashboard.validation';

test.describe('Truck Registration', () => {
  test.beforeEach(async ({ page }) => {
    await loginToSfs(page);
  });

  test('SR-TRK-001 [Smoke] Verify Truck Registration Dashboard opens from Stock Receipt and shows the list of trucks as per status', async ({ page }) => {
    const trk = new TruckRegistrationPage(page);
    await trk.open();

    const statuses = [
      'All',
      'Expected',
      'Arrived',
      'Transit',
      'Unloading In-Progress',
      'Unloading Completed',
      'Out',
    ];
    await expectStatusFilterCountsToMatchDashboardRecords(page, statuses);

    const truckList = page.locator('table.table-bordered.table-striped');
    await expect(truckList.locator('thead th').filter({ hasText: 'Truck No.' })).toHaveCount(1);
    await expect(truckList.locator('thead th').filter({ hasText: 'Truck Type' })).toHaveCount(1);
    await expect(page.getByRole('button', { name: 'Add New Truck' })).toBeVisible();
  });

  test('SR-TRK-002 Verify truck-number search, no-match results, and Reset', async ({ page }) => {
    const trk = new TruckRegistrationPage(page);
    const truck = newTruck();
    await trk.registerTruck(truck);
    await trk.openDashboard();

    const truckList = page.locator('table.table-bordered.table-striped');
    const rows = truckList.locator('tbody tr');
    await expect(truckList).toBeVisible();
    const allRowsCount = await rows.count();
    expect(allRowsCount).toBeGreaterThan(0);

    const truckNumberSearch = page.locator('#txtSearchTruckNum');
    const openSearchCriteria = async () => {
      if (!(await truckNumberSearch.isVisible())) {
        await page.getByText('Define Search Criteria', { exact: true }).first().click();
      }
      await expect(truckNumberSearch).toBeVisible();
    };

    await openSearchCriteria();
    await truckNumberSearch.fill(truck.truckNo);
    await page.getByRole('button', { name: 'Search', exact: true }).click();
    await expect(page.getByText(/Total Records\s*:\s*1/)).toBeVisible();
    await expect(rows.filter({ hasText: truck.truckNo })).toHaveCount(1);

    await openSearchCriteria();
    await page.locator('#btnReset').click();
    await expect(truckNumberSearch).toBeEmpty();
    await expect(rows).toHaveCount(allRowsCount);
    await expect(truckList.getByText(truck.truckNo, { exact: true })).toBeVisible();

    const noMatchTruckNumber = `NO-MATCH-${truck.truckNo}`;
    await openSearchCriteria();
    await truckNumberSearch.fill(noMatchTruckNumber);
    await page.getByRole('button', { name: 'Search', exact: true }).click();
    await expect(page.getByText(/Total Records\s*:\s*0/)).toBeVisible();
    await expect(truckList.getByText(noMatchTruckNumber, { exact: true })).toHaveCount(0);

    await openSearchCriteria();
    await page.locator('#btnReset').click();
    await expect(truckNumberSearch).toBeEmpty();
    await expect(rows).toHaveCount(allRowsCount);
  });

  test('SR-TRK-006 Verify Arrived Time and truck details appear on the dashboard', async ({ page }) => {
    const trk = new TruckRegistrationPage(page);
    const truck = newTruck();

    await trk.registerTruck(truck);
    await trk.markArrived();
    await trk.openDashboard();
    await trk.expectTruckArrivalOnDashboard(truck);
  });

  test('SR-TRK-009 [Smoke] Register a Goods In truck and see it in the list', async ({ page }) => {
    const trk = new TruckRegistrationPage(page);
    const truck = newTruck();

    await trk.registerTruck(truck);
    await trk.openDashboard();
    await trk.expectTruckListed(truck.truckNo);
  });

  test('SR-TRK-010 [Negative] Prevent saving when a mandatory truck field is empty', async ({ page }) => {
    const trk = new TruckRegistrationPage(page);
    const truck = newTruck();

    await trk.open();
    await trk.fillTruckInfo(truck);

    const requiredFieldCases = [
      {
        message: 'Please enter Truck/Tractor Number',
        clear: () => page.locator('#txtTruckNumber').fill(''),
        restore: () => page.locator('#txtTruckNumber').fill(truck.truckNo),
      },
      {
        message: 'Please select Truck Type',
        clear: () => page.locator('#drpTruckType').selectOption('0'),
        restore: () => page.locator('#drpTruckType').selectOption({ label: truck.truckType }),
      },
      {
        message: 'Please select Truck Delivery Type',
        clear: () => page.locator('#drpTruckDeliveryType').selectOption('0'),
        restore: () => page.locator('#drpTruckDeliveryType').selectOption({ label: truck.deliveryType }),
      },
      {
        message: 'Please enter License Number',
        clear: () => page.locator('#txtDriverLicense').fill(''),
        restore: () => page.locator('#txtDriverLicense').fill(truck.licence),
      },
      {
        message: 'Please enter Driver Name',
        clear: () => page.locator('#txtDriverName').fill(''),
        restore: () => page.locator('#txtDriverName').fill(truck.driver),
      },
    ];

    for (const requiredFieldCase of requiredFieldCases) {
      await requiredFieldCase.clear();
      await page.locator('#ContentPlaceHolder1_btnSave').click();
      await expect(page.getByText(requiredFieldCase.message, { exact: true })).toBeVisible();
      await page.getByRole('link', { name: 'OK' }).click();
      await requiredFieldCase.restore();
    }

    await trk.openDashboard();
    const truckList = page.locator('table.table-bordered.table-striped');
    await expect(truckList.getByText(truck.truckNo, { exact: true })).toHaveCount(0);
  });

  test('SR-TRK-011 [Positive] Add multiple Goods In orders to one truck', async ({ page }) => {
    const trk = new TruckRegistrationPage(page);
    const truck = newTruck({ orders: [...multipleGoodsInOrders] });

    await trk.registerTruck(truck);
    await trk.openDashboard();

    const truckList = page.locator('table.table-bordered.table-striped');
    const row = truckList.locator('tbody > tr').filter({ hasText: truck.truckNo });
    await expect(row).toHaveCount(1);
    const orderNumberHeader = truckList.locator('thead th').filter({ hasText: 'Order Number' });
    await expect(orderNumberHeader).toHaveCount(1);
    const orderNumberIndex = await orderNumberHeader.evaluate(header => (header as HTMLTableCellElement).cellIndex);
    const orderNumberCell = row.locator(':scope > td').nth(orderNumberIndex);
    await expect(orderNumberCell).toContainText(new RegExp(truck.orders.join('|')));
    await expect(orderNumberCell).toContainText(/\(\s*\+1\s*\)/);

    const truckNumberHeader = truckList.locator('thead th').filter({ hasText: 'Truck No.' });
    await expect(truckNumberHeader).toHaveCount(1);
    const truckNumberIndex = await truckNumberHeader.evaluate(header => (header as HTMLTableCellElement).cellIndex);
    await row.locator(':scope > td').nth(truckNumberIndex).click();
    const actionsRow = row.locator('xpath=following-sibling::tr[1]');
    await actionsRow.getByText('Truck Information', { exact: true }).click();
    await expect(page.locator('#txtTruckNumber')).toHaveValue(truck.truckNo);
    const savedOrderFields = page.locator('input.ordernum');
    for (const [index, order] of truck.orders.entries()) {
      await expect(savedOrderFields.nth(index)).toHaveValue(order);
    }
  });

  test('SR-TRK-012 [Negative] Reject a Goods In order number that does not exist', async ({ page }) => {
    const trk = new TruckRegistrationPage(page);
    const truck = newTruck({ orders: [nonexistentGoodsInOrder] });

    await trk.open();
    await trk.fillTruckInfo(truck);
    await page.locator('#ContentPlaceHolder1_btnSave').click();
    await expect(page.getByText('Order is not available in the system', { exact: true })).toBeVisible();
    await page.getByRole('link', { name: 'OK' }).click();
    await trk.openDashboard();

    const truckList = page.locator('table.table-bordered.table-striped');
    await expect(truckList.getByText(truck.truckNo, { exact: true })).toHaveCount(0);
  });

  test('SR-TRK-019 [Smoke] Mark a registered truck as Arrived', async ({ page }) => {
    const trk = new TruckRegistrationPage(page);
    const truck = newTruck();

    await trk.registerTruck(truck);   // register first, so this test has its own truck
    await trk.markArrived();
    await trk.expectStatus('Arrived');
  });

  test('SR-TRK-015 [Positive] Submit a completed truck survey for an Arrived truck', async ({ page }) => {
    const trk = new TruckRegistrationPage(page);
    const truck = newTruck({ truckType: '20 ft container', driver: 'Binu' });

    await trk.registerTruck(truck);
    await trk.markArrived();
    const surveySubmitted = await trk.completeTruckSurveyWithYesAnswers();
    test.skip(!surveySubmitted, 'No checklist is configured for this truck.');
    await expect(page.getByText('Assign Docking Station', { exact: true }).first()).toBeVisible();
  });

  test('SR-TRK-017 [Negative] Prevent survey submission when no answers are selected', async ({ page }) => {
    const trk = new TruckRegistrationPage(page);
    const truck = newTruck({ truckType: '20 ft container', driver: 'Binu' });

    await trk.registerTruck(truck);
    await trk.markArrived();
    const checklistAvailable = await trk.prepareTruckSurveyWithNoAnswers();
    test.skip(!checklistAvailable, 'No checklist is configured for this truck.');

    await page.getByRole('button', { name: 'Submit', exact: true }).click();
    await expect(page.getByText('No answers are filled to submit', { exact: true })).toBeVisible();
    await page.getByRole('link', { name: 'OK' }).click();
    await expect(page.getByText('Successfully saved the checklist Information', { exact: true })).toHaveCount(0);
    await expect(page.getByText('0 of 1 answered', { exact: true })).toHaveCount(2);
  });

  test('SR-TRK-028 [Smoke] Record In Weight, complete the survey, assign a dock, and verify Transit', async ({ page }) => {
    const trk = new TruckRegistrationPage(page);
    const truck = newTruck();
    

    await trk.registerTruck(truck);
    await trk.markArrived();
    await trk.openTruckWeight();
    await trk.saveInWeightWithoutScale('800');
    const surveySubmitted = await trk.completeTruckSurveyWithYesAnswers();
    test.skip(!surveySubmitted, 'No checklist is configured for this truck.');
    await trk.assignDockingStation();
    await trk.expectTruckInStatus(truck.truckNo, 'Transit');
  });

  test('SR-TRK-038 Open the Truck Weight tab', async ({ page }) => {
    const trk = new TruckRegistrationPage(page);
    const truck = newTruck();

    await trk.registerTruck(truck);
    await trk.markArrived();
    await trk.openTruckWeight();
    await expect(page.locator('#drpWeighScale')).toBeVisible();
  });

  test('SR-TRK-037 Save an In Weight without selecting a weighing scale', async ({ page }) => {
    const trk = new TruckRegistrationPage(page);
    const truck = newTruck();

    await trk.registerTruck(truck);
    await trk.markArrived();
    await trk.openTruckWeight();
    await trk.saveInWeightWithoutScale('800');
  });
});