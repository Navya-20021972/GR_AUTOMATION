# Truck Registration Test Case Update Log

Working record for reconciling the automated tests with `TR_Testcases.xlsx` at the end. Treat the workbook as a draft; record observed application behavior and decisions here as cases are verified. The shared truck fixture and case usage are tracked in [`data/truck-registration-test-data.md`](../../data/truck-registration-test-data.md).

| Workbook case | Automation test | Current status | Details to carry into the workbook |
| --- | --- | --- | --- |
| TRK_TC_001 | SR-TRK-001 | Updated; rerun pending | Checks the seven dashboard status filters, verifies each displayed count matches the table's Total Records count when selected, and verifies clicking the selected filter again restores the All view. Also checks the Truck No./Truck Type headers and Add New Truck. |
| TRK_TC_002 | SR-TRK-002 | Passed | Searches for the newly registered truck by truck number, verifies Total Records is 1 and the truck row is shown, then uses Reset and verifies the field clears and the full row count returns. A no-match search verifies Total Records is 0; Reset restores the full list again. Search results use padded table rows, so assertions use the displayed record total and matching row rather than raw `<tr>` count. The dashboard collapses the criteria panel after Search, so the test reopens it before Reset. |
| TRK_TC_003 | — | Deferred by user | Exit automation is saved, but not active, in [`deferred/SR-TRK-003-exit-automation.md`](./deferred/SR-TRK-003-exit-automation.md). The UI presents an “Unloading is not started” confirmation; the dashboard row updates after reload. Revisit when this flow is in scope. |
| TRK_TC_006 | SR-TRK-006 | Passed | Registers a truck, marks it Arrived using the existing workflow, then verifies the dashboard shows Arrived status, Arrived Time, truck number, truck type, driver, and order. |
| TRK_TC_030 (dashboard serial 8) | — | Planned; automation later | Register and process a Goods In truck through Arrived, survey submission, and initial docking-station assignment. From the Transit dashboard row action, assign a different selectable docking station and verify the updated station is shown in the dashboard. Any selectable station may be used; it does not have to be free/green. TRK_TC_008 remains mapped to the existing Truck Weight case. |
| TRK_TC_009 | SR-TRK-009 | Passed | Registration test uses the truck type and delivery type from test data. Values must match the plant dropdown labels. |
| TRK_TC_010 | SR-TRK-010 | Passed | Tries saving with each of the five mandatory fields blank, expects the app's field-specific validation message, then checks the unique truck number was not added to the dashboard. |
| TRK_TC_011 | SR-TRK-011 | Passed | Uses Add More to enter two provided Goods In order numbers, saves one truck, verifies the dashboard shows one of the submitted orders with (+1), then opens Truck Information and verifies both orders are present. The observed dashboard displayed the second order as the visible order. |
| TRK_TC_012 | SR-TRK-012 | Passed | Attempts to register a Goods In truck with the supplied non-existent order `9999999999`, verifies the app displays “Order is not available in the system,” dismisses the message, then verifies the truck does not appear on the dashboard. |
| TRK_TC_015 | SR-TRK-015 | Passed | Registers a Goods In truck with the first-listed truck type, driver Binu, and a valid current Goods In order; marks it Arrived, answers Yes to both checklist sections, confirms each shows 1 of 1 answered, submits, and verifies the success message. |
| TRK_TC_017 | SR-TRK-017 | Passed | Revised to match observed behavior: a partially answered survey can be submitted, but a survey with no answers displays “No answers are filled to submit.” The test leaves both checklists unanswered, verifies the validation message, and confirms the survey remains unsaved. |
| TRK_TC_019 | SR-TRK-028 | Previously blocked; rerun pending | Registers a Goods In truck, marks it Arrived, records In Weight `800` without selecting a scale, submits the survey, assigns a dock, then verifies the truck under the dashboard's Transit filter. Dock selection prefers a purple/proposed dock, then green, then red. The prior run was blocked when no free green dock was available; the current helper can fall back to a red dock, and the revised test has not yet been run. |
| TRK_TC_022 | SR-TRK-038 | Previously passed | Opens Truck Weight and checks the weighing-scale control. |
| TRK_TC_023 | SR-TRK-037 | Previously passed | Replaced the ineffective “do not save” assertion with saving an In Weight without selecting a scale. |

## Pending workbook reconciliation

- Verify each code-to-workbook case mapping against the revised workbook.
- Reconcile the TRK_TC_002 conflict: the detailed test-case sheet defines search/reset, while Workflow_Mapping defines status-filter behavior. Search/reset was implemented per the user's choice; decide whether status-filter behavior needs a separate case.
- Update execution results only from the final agreed test runs.
