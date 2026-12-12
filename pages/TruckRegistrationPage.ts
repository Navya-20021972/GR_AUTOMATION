import { Page, expect } from '@playwright/test';
import { Truck } from '../data/truckRegistration.data';

export class TruckRegistrationPage {
  constructor(private page: Page) {}

  // RS-02: Stock Receipt > On going Truck Registration
  async open() {
    await this.page.getByRole('link', { name: 'Stock Receipt' }).click();
    await this.page.getByRole('link', { name: 'On going Truck Registration' }).click();
    await expect(this.page.getByRole('button', { name: 'Add New Truck' })).toBeVisible();
  }

  async openDashboard() {
    await this.page.locator('#lnkRegistrationDashboard').click();
  }

  async openTruckWeight() {
    await this.page.getByText('Truck Weight', { exact: true }).first().click();
    await expect(this.page.locator('#divTruckWeight')).toBeVisible();
  }

  async saveInWeightWithoutScale(weight: string) {
    await this.page.locator('#drpWeighScale').selectOption({ label: 'Select' });
    const inWeight = this.page.locator('#divTruckWeight input[type="text"]').first();
    await inWeight.fill(weight);
    await this.page.getByRole('button', { name: 'Save', exact: true }).first().click();
    await expect(inWeight).toHaveValue(weight);
  }

  // RS-03: Add New Truck and fill the form
  async fillTruckInfo(t: Truck) {
    await this.page.getByRole('button', { name: 'Add New Truck' }).click();
    await this.page.locator('#txtTruckNumber').fill(t.truckNo);

    const truckType = this.page.locator('#drpTruckType');
    const truckTypeOption = truckType.locator('option', { hasText: t.truckType });
    await expect(truckTypeOption).toHaveCount(1);
    const truckTypeValue = await truckTypeOption.getAttribute('value');
    if (truckTypeValue === null) {
      throw new Error(`Truck type option has no value: ${t.truckType}`);
    }
    await truckType.selectOption(truckTypeValue);
    await expect(truckType.locator('option:checked')).toHaveText(new RegExp(`^${t.truckType}$`, 'i'));

    const deliveryType = this.page.locator('#drpTruckDeliveryType');
    const deliveryTypeOption = deliveryType.locator('option', { hasText: t.deliveryType });
    await expect(deliveryTypeOption).toHaveCount(1);
    const deliveryTypeValue = await deliveryTypeOption.getAttribute('value');
    if (deliveryTypeValue === null) {
      throw new Error(`Truck delivery type option has no value: ${t.deliveryType}`);
    }
    await deliveryType.selectOption(deliveryTypeValue);
    await expect(deliveryType.locator('option:checked')).toHaveText(t.deliveryType);

    await this.page.locator('#txtDriverLicense').fill(t.licence);
    await this.page.locator('#txtDriverName').fill(t.driver);

    if (t.orders.length === 0) {
      throw new Error('At least one order number is required.');
    }
    const orderFields = this.page.locator('input.ordernum');
    await orderFields.first().fill(t.orders[0]);
    for (const order of t.orders.slice(1)) {
      const currentFieldCount = await orderFields.count();
      await this.page.getByRole('button', { name: 'Add More', exact: true }).first().click();
      await expect(orderFields).toHaveCount(currentFieldCount + 1);
      await orderFields.last().fill(order);
    }
  }

  // RS-04: Save
  async save() {
    await this.page.getByRole('button', { name: 'Save' }).click();
    await this.page.getByRole('link', { name: 'OK' }).click();
  }

  // RS-03 + RS-04 in one step: register a truck, stays on the truck screen
  async registerTruck(t: Truck) {
    await this.open();
    await this.fillTruckInfo(t);
    await this.save();
  }

   // RS-05: mark the truck Arrived (manual p.45-46)
  async markArrived() {
    await this.page.getByRole('button', { name: 'Arrived', exact: true }).click();
    await expect(
      this.page.getByText('Are you sure, you want to mark the truck as arrived?')
    ).toBeVisible();
    await this.page.getByRole('link', { name: 'Confirm' }).click();
    await this.page.getByRole('link', { name: 'OK' }).click();
    // wait until the page has settled on the Arrived status before doing anything else
    await this.expectStatus('Arrived');
    await this.page.waitForLoadState('networkidle');
  }

  async completeTruckSurveyWithYesAnswers(): Promise<boolean> {
    if (!(await this.openTruckSurvey())) return false;

    await this.page.getByText('truck arrival', { exact: true }).click();
    await this.page.getByText('Yes', { exact: true }).first().click();

    await this.page.getByText('truck driver', { exact: true }).click();
    await this.page.getByText('Yes', { exact: true }).last().click();

    await expect(this.page.getByText('1 of 1 answered', { exact: true })).toHaveCount(2);
    await this.submitTruckSurvey();
    return true;
  }

  async prepareTruckSurveyWithNoAnswers(): Promise<boolean> {
    if (!(await this.openTruckSurvey())) return false;

    await this.page.getByText('truck arrival', { exact: true }).click();
    await this.page.getByText('truck driver', { exact: true }).click();

    await expect(this.page.getByText('0 of 1 answered', { exact: true })).toHaveCount(2);
    return true;
  }

  async completeTruckSurveyWithDefaultAnswers(): Promise<boolean> {
    if (!(await this.openTruckSurvey())) return false;

    const defaults = this.page.getByRole('button', { name: 'Set To Default Selection', exact: true });
    await expect(defaults).toHaveCount(2);
    await defaults.nth(0).click();
    await defaults.nth(1).click();
    await expect(this.page.getByText('1 of 1 answered', { exact: true })).toHaveCount(2);
    await this.submitTruckSurvey();
    return true;
  }

  private async openTruckSurvey(): Promise<boolean> {
    await this.page.getByText('Truck Survey', { exact: true }).click();
    await expect(this.page.getByText('Select Type Of Checklist Form')).toBeVisible();

    const hasConfiguredChecklists = await this.page.locator('#drpChecklist option').evaluateAll(options =>
      options.some(option => {
        if (!(option instanceof HTMLOptionElement)) return false;
        const label = option.textContent?.trim();
        return Boolean(label && label !== 'Please Select' && option.value);
      })
    );
    if (!hasConfiguredChecklists) {
      console.info('No truck checklist is configured; skipping the survey and continuing the workflow.');
      return false;
    }

    return true;
  }

  private async submitTruckSurvey() {
    await this.page.getByRole('button', { name: 'Submit', exact: true }).click();
    await expect(
      this.page.getByText('Successfully saved the checklist Information', { exact: true })
    ).toBeVisible();
  }

  // Status shown top right of the truck screen, e.g. "Status: (Arrived)"
  async expectStatus(status: string) {
    await expect(
      this.page.getByText(new RegExp(`Status:\\s*\\(${status}\\)`)).first()
    ).toBeVisible({ timeout: 20000 });
  }

  async expectTruckListed(truckNo: string) {
    await this.page.waitForLoadState('networkidle');
    await expect(this.page.getByText(truckNo).first()).toBeVisible({ timeout: 20000 });
  }

  async expectTruckInStatus(truckNo: string, status: string) {
    await this.openDashboard();
    await this.page.getByText(status, { exact: true }).click();
    await expect(this.page.getByText(truckNo, { exact: true })).toBeVisible({ timeout: 20000 });
  }

  async expectTruckArrivalOnDashboard(truck: Truck) {
    const table = this.page.locator('table.table-bordered.table-striped');
    const row = table.locator('tbody > tr').filter({ hasText: truck.truckNo });
    await expect(row).toHaveCount(1, { timeout: 20000 });
    await expect(row.locator(':scope > td').first().locator('.td-bar-status')).toHaveClass(/arrived/);

    const cellForHeader = async (headerText: string) => {
      const header = table.locator('thead th').filter({ hasText: headerText });
      await expect(header).toHaveCount(1);
      const index = await header.evaluate(element => (element as HTMLTableCellElement).cellIndex);
      return row.locator(':scope > td').nth(index);
    };

    await expect(await cellForHeader('Truck No.')).toHaveText(truck.truckNo);
    await expect(await cellForHeader('Truck Type')).toContainText(truck.truckType, { ignoreCase: true });
    await expect(await cellForHeader('Driver Name')).toHaveText(truck.driver);
    await expect(await cellForHeader('Arrived Time')).not.toBeEmpty();
    await expect(await cellForHeader('Order Number')).toContainText(truck.orders[0]);
  }

    // RS-07: assign a docking station.
  // Preference: 1) a dock with the purple highlight (proposed by the system, red or green)
  //             2) otherwise a green (free) dock
  //             3) otherwise a red (busy) dock
  async assignDockingStation(): Promise<'purple' | 'green' | 'red'> {
    await this.page.getByText('Assign Docking Station', { exact: true }).first().click();

    const slots = this.page.locator('#divAssignStation .park-slot');
    await slots.first().waitFor({ timeout: 10000 });

    // Look at every dock: is it purple, and is it green or red?
    const info = await slots.evaluateAll((els) => {
      const isPurple = (rgb: string) => {
        const m = rgb.match(/\d+/g);
        if (!m) return false;
        const [r, g, b] = m.map(Number);
        return r - g > 40 && b - g > 40;
      };
      return els.map((el) => {
        const parts = [el, ...Array.from(el.querySelectorAll('.park-border, .box'))];
        const purple = parts.some((p) => {
          const cs = getComputedStyle(p);
          const cls = (p.getAttribute('class') || '').toLowerCase();
          return /purple|propos|suggest/.test(cls) ||
            isPurple(cs.borderTopColor) || isPurple(cs.backgroundColor) || isPurple(cs.outlineColor);
        });
        const color = el.classList.contains('green') ? 'green'
                    : el.classList.contains('red') ? 'red' : 'other';
        return { purple, color };
      });
    });

    const purpleIdx = info.findIndex((d) => d.purple);
    const greenIdx = info.findIndex((d) => d.color === 'green');
    const redIdx = info.findIndex((d) => d.color === 'red');
    console.log(`docks: ${info.length} total, ${info.filter((d) => d.purple).length} purple, ` +
      `${info.filter((d) => d.color === 'green').length} green, ${info.filter((d) => d.color === 'red').length} red`);

    let idx: number, kind: 'purple' | 'green' | 'red';
    if (purpleIdx !== -1) { idx = purpleIdx; kind = 'purple'; }
    else if (greenIdx !== -1) { idx = greenIdx; kind = 'green'; }
    else if (redIdx !== -1) { idx = redIdx; kind = 'red'; }
    else throw new Error('No docking station found in the Assign Station section.');

    console.log(`assigning a ${kind} dock`);
    await slots.nth(idx).locator('.box').click();
    await this.page.getByRole('button', { name: 'Assign', exact: true }).click();
    return kind;
  }
}