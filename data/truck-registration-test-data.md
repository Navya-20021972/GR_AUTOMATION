# Truck Registration Test Data by Case

This file records the user-supplied or generated inputs for each workbook case. The reusable defaults live in `truckRegistration.data.ts`; exact generated values should be copied here after each test run so the record shows what that run actually used.

Login credentials are intentionally not recorded here.

## TRK_TC_001 — SR-TRK-001

- **Inputs entered:** None. This is a dashboard-only test; it does not register or modify a truck.
- **Values checked:** All, Expected, Arrived, Transit, Unloading In-Progress, Unloading Completed, and Out; each displayed count is compared with the dashboard's `Total Records` count after selecting the status. Clicking the selected status again is checked as the reset path. Also checks Truck No. and Truck Type headers and Add New Truck.
- **Run result:** The expanded validation is implemented; rerun pending.

## TRK_TC_002 — SR-TRK-002

- **Inputs entered:** A newly registered truck using `newTruck()`.
- **Search input:** That run's generated truck number.
- **Negative-search input:** `NO-MATCH-<generated truck number>`.
- **Historical values:** The exact fixture values and generated truck number from the passing run were not saved, so they cannot be reliably reconstructed.

## TRK_TC_003 — SR-TRK-003

- **Status:** Deferred by user; no active SR-TRK-003 test is retained.
- **Observed behavior:** Exit displays an “Unloading is not started” confirmation. A successful Exit request updated the record to Out with Return Time, but the existing dashboard remained stale until reloaded.
- **Recorded failed-attempt input:** Truck number `39225753`; truck type `44ft`; delivery type `Goods In`; license `DL-39225753`; driver `Meera`; order number `4391069850`. That attempt stopped before verifying Exit or Return Time.
- **Exploratory run:** The confirmation-and-refresh flow passed once before being deferred; its generated truck number was not captured.

## TRK_TC_006 — SR-TRK-006

- **Inputs used on the passing run:** Truck Type `44Ft`; Delivery Type `Goods In`; Driver `driver-<generated truck number>`; Order `4391070585`; License `DL-<generated truck number>`. Truck number is generated as the last 8 digits of `Date.now()`; its exact value was not printed in the test output.
- **Action:** Marks that truck Arrived using the existing Arrived workflow.
- **Dashboard values checked:** Arrived status, truck number, truck type, driver name, non-empty Arrived Time, and order number.
- **Run result:** Passed.

## TRK_TC_030 — Dashboard serial 8; planned, not automated

- **Inputs:** Goods In; first-listed truck type `20 ft container`; driver `Binu`; order `4391082276`; truck number and license generated from the same timestamp.
- **Scenario:** Complete registration, mark the truck Arrived, submit the survey, and assign an initial dock. From the Transit dashboard row action, open Assign Docking Station, choose a different selectable station, and verify the dashboard shows the updated assignment.
- **Precondition:** A different docking station is selectable for reassignment. It does not have to be free/green.
- **Automation status:** Deferred at the user's request; automate later.

## TRK_TC_010 — SR-TRK-010

- **Inputs in exploratory validation probe:** Truck number `42772186`; Truck Type `40 ft Container`; Delivery Type `Goods In`; License `DL-42772186`; Driver `driver-42772186`; Order `4391071535`.
- **Fields left blank individually:** Truck/Tractor Number, Truck Type, Truck Delivery Type, License Number, and Driver Name.
- **Observed messages:** `Please enter Truck/Tractor Number`; `Please select Truck Type`; `Please select Truck Delivery Type`; `Please enter License Number`; `Please enter Driver Name`. The probe observed zero POST requests during each invalid Save attempt.
- **Automated test data:** Uses a fresh `newTruck()` fixture: Truck Type `40 ft Container`; Delivery Type `Goods In`; Driver `driver-<generated truck number>`; Order `4391071535`; License `DL-<generated truck number>`. The exact generated truck number was not printed in the test output.
- **Run result:** Passed.

## TRK_TC_011 — SR-TRK-011

- **Goods In order numbers:** `4391078191` and `4391079223` (provided by the user; specified as valid, unreceived Dragon Plant orders).
- **Other truck data:** Uses `newTruck()` for the generated truck number/license and the current fixture’s truck type, driver, and other registration values.
- **Values checked:** Dashboard shows one of the submitted orders with `(+1)`; Truck Information contains both order numbers.
- **Observed dashboard display:** `4391079223 (+1)`.
- **Run result:** Passed. The generated truck number was not printed in the test output.

## TRK_TC_012 — SR-TRK-012

- **Goods In order number:** `9999999999` (specified in the test case as not present in the system).
- **Other truck data:** Uses a fresh `newTruck()` fixture for truck number/license and the current fixture’s truck type and driver.
- **Observed validation:** `Order is not available in the system`.
- **Values checked:** The validation appears after Save, and the attempted truck number does not appear on the dashboard.
- **Run result:** Passed. The generated truck number was not printed in the test output.

## TRK_TC_015 — SR-TRK-015

- **Inputs:** Goods In; first-listed truck type `20 ft container`; driver `Binu`; order `4391082276`; truck number and license generated from the same timestamp.
- **Action and values checked:** Marks the truck Arrived, answers Yes to each of the two checklist sections, verifies each shows `1 of 1 answered`, submits, and verifies `Successfully saved the checklist Information`.
- **Run result:** Passed. The generated truck number was not printed in the test output.

## TRK_TC_017 — SR-TRK-017

- **Inputs:** Goods In; first-listed truck type `20 ft container`; driver `Binu`; order `4391082276`; truck number and license generated from the same timestamp.
- **Survey answers:** No answers selected; both checklists show `0 of 1 answered`.
- **Expected validation:** `No answers are filled to submit`; survey remains unsaved.
- **Run result:** Passed. The generated truck number was not printed in the test output.

## TRK_TC_019 — SR-TRK-028

- **Inputs:** Current `newTruck()` defaults: Goods In; truck type `40 ft Container`; driver, truck number, and license generated from the same timestamp; order `4391082276`.
- **Action and values checked:** Marks the truck Arrived, saves In Weight `800` without selecting a scale, answers Yes to both survey sections, assigns a dock, and verifies the truck appears in the dashboard's Transit filter.
- **Dock selection:** Prefers a purple/proposed dock, then green, then red.
- **Run result:** The earlier version was reported blocked when no free green dock was available. The revised test now includes In Weight entry and has not yet been run; the current dock helper can fall back to a red dock.

## Other implemented cases

| Workbook case | Automation test | Inputs used / known record |
| --- | --- | --- |
| TRK_TC_009 | SR-TRK-009 | Latest user-reported run passed. It registered a truck using the fixture values recorded below; the exact generated truck number was not included in the output. |
| TRK_TC_022 | SR-TRK-038 | Registers a truck using `newTruck()`. Exact passing-run fixture values were not retained. |
| TRK_TC_023 | SR-TRK-037 | Entered In Weight `800` without selecting a scale. At the time of the reported passing run, shared defaults were Driver `Binu`, In Weight `1000`, and Out Weight `500`; the exact truck number and order number were not retained. |

## Current shared defaults

These are the current values in `truckRegistration.data.ts`; they are not a substitute for historical per-run values above.

| Field | Current value / generation rule |
| --- | --- |
| Truck number | Unique per run: last 8 digits of `Date.now()` |
| Truck type | `20 ft container` |
| Delivery type | `Goods In` |
| Order number | `4391082276` |
| Driver license | `DL-<generated truck number>` |
| Driver name | `driver-<generated truck number>` |
| In Weight | `10000` |
| Out Weight | `6000` |

## Recording future runs

After each case is run, add the case ID, test ID, exact generated truck number and license, selected truck type and delivery type, order number, any other values entered, and whether the run passed or failed. Keep failed-attempt inputs clearly marked as failed rather than recording them as passing data.
