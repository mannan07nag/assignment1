# Automation: Personal Bookmark Manager

## Implementation Plan vs. Actual

| Item | Plan | Actual |
|---|---|---|
| Framework | Playwright with JavaScript for UI and API | As planned, Playwright 1.56.1 |
| Structure | Extend the starter project | Six test files in the project root, next to the supplied `smoke.spec.js` |
| Cases automated | At least 12 | All 26 designed cases |
| Node.js | 22.23.2 (recommended) | v26.15.1, because installing 22.23.2 needed administrator approval |
| Browser | Playwright's own Chromium | Installed Google Chrome, because the Chromium installation did not finish |
| Dependencies | Starter dependencies only | As planned, nothing added |

## Automated Coverage

31 tests cover 26 cases: 18 UI, 12 API and 1 UI + API. The supplied smoke test brings the total to 32.

| Case | Level | Test file | Test name |
|---|---|---|---|
| TC-01 | UI | [website.spec.js](../src/website.spec.js) | TC-01 UI: add a bookmark with a title and two tags |
| TC-02 | UI | [website.spec.js](../src/website.spec.js) | TC-02 UI: a retrieved title is filled in and can be changed |
| TC-03 | UI | [website.spec.js](../src/website.spec.js) | TC-03 UI: a bookmark can be saved when no title is found |
| TC-04 | API | [api-rules.spec.js](../src/api-rules.spec.js) | TC-04 API: tags are trimmed, lowercased and deduplicated |
| TC-05 | API | [list-order.spec.js](../src/list-order.spec.js) | TC-05 API: bookmarks are returned newest first |
| TC-05 | UI | [list-order.spec.js](../src/list-order.spec.js) | TC-05 UI: bookmarks are shown newest first |
| TC-06 | UI | [website.spec.js](../src/website.spec.js) | TC-06 UI: filter by tag, then clear the filter |
| TC-07 | UI | [website.spec.js](../src/website.spec.js) | TC-07 UI: search finds a title in any letter case |
| TC-07 | UI | [website.spec.js](../src/website.spec.js) | TC-07 UI: search finds a bookmark by its URL |
| TC-07 | API | [api-rules.spec.js](../src/api-rules.spec.js) | TC-07 API: search finds a bookmark by its URL |
| TC-08 | UI | [website.spec.js](../src/website.spec.js) | TC-08 UI: search and tag filter work together |
| TC-09 | UI | [website.spec.js](../src/website.spec.js) | TC-09 UI: no results shows a message, and Clear brings the list back |
| TC-10 | UI | [website.spec.js](../src/website.spec.js) | TC-10 UI: an edited title is still there after a refresh |
| TC-10 | API | [api-rules.spec.js](../src/api-rules.spec.js) | TC-10 API: edit saves new values and keeps ID, date and position |
| TC-11 | UI | [website.spec.js](../src/website.spec.js) | TC-11 UI: an edit with an invalid URL is rejected |
| TC-12 | UI | [delete-cancel.spec.js](../src/delete-cancel.spec.js) | TC-12 UI: Cancel keeps the bookmark |
| TC-12 | UI | [delete-cancel.spec.js](../src/delete-cancel.spec.js) | TC-12 UI: Escape keeps the bookmark |
| TC-13 | UI | [website.spec.js](../src/website.spec.js) | TC-13 UI: confirming the delete removes the bookmark |
| TC-14 | UI + API | [restart.spec.js](../src/restart.spec.js) | TC-14 UI + API: changes are still there after the app restarts |
| TC-15 | UI | [website.spec.js](../src/website.spec.js) | TC-15 UI: an empty URL is rejected |
| TC-16 | API | [api-rules.spec.js](../src/api-rules.spec.js) | TC-16 API: invalid URLs are rejected and not saved |
| TC-17 | API | [api-rules.spec.js](../src/api-rules.spec.js) | TC-17 API: a duplicate URL is rejected and not saved |
| TC-18 | UI | [restart.spec.js](../src/restart.spec.js) | TC-18 UI: an empty library shows a message, and adding a bookmark replaces it |
| TC-19 | UI | [website.spec.js](../src/website.spec.js) | TC-19 UI: cancelling an edit changes nothing |
| TC-20 | API | [api-extra.spec.js](../src/api-extra.spec.js) | TC-20 API: a request just under 32 KiB is accepted and one just over is rejected |
| TC-21 | API | [api-rules.spec.js](../src/api-rules.spec.js) | TC-21 API: only an exact URL match counts as a duplicate |
| TC-22 | API | [restart.spec.js](../src/restart.spec.js) | TC-22 API: reset brings back the original 20 bookmarks |
| TC-23 | API | [api-extra.spec.js](../src/api-extra.spec.js) | TC-23 API: an edit with only a URL retrieves the title and clears the tags |
| TC-24 | API | [api-rules.spec.js](../src/api-rules.spec.js) | TC-24 API: a deleted bookmark is gone |
| TC-25 | UI | [website.spec.js](../src/website.spec.js) | TC-25 UI: a duplicate URL is rejected |
| TC-26 | API | [api-rules.spec.js](../src/api-rules.spec.js) | TC-26 API: tag filter is exact, ignores case and combines with search |

Create, read, edit and delete are covered in both the UI and the API.

### Example UI test (TC-12, finds DEF-03)

```js
async function checkBookmarkIsKept(page, request, closeDialog) {
  const deleteRequests = [];
  page.on('request', (r) => {
    if (r.method() === 'DELETE') deleteRequests.push(r.url());
  });

  await page.goto('/');
  const card = page.getByTestId(`bookmark-${id}`);
  await card.getByRole('button', { name: /^delete/i }).click();

  const cancel = page.getByRole('button', { name: /cancel/i });
  await expect(cancel).toBeVisible();
  await closeDialog(cancel);
  await expect(cancel).toBeHidden();

  await page.reload();
  expect.soft(deleteRequests, 'no delete request should be sent').toEqual([]);
  const saved = await request.get(`/api/bookmarks/${id}`);
  expect.soft(saved.status(), 'bookmark should still be saved').toBe(200);
  await expect(card, 'bookmark should still be on the page').toBeVisible();
}

test('TC-12 UI: Cancel keeps the bookmark', async ({ page, request }) => {
  await checkBookmarkIsKept(page, request, (cancel) => cancel.click());
});
```

The bookmark is created before each test and removed afterwards.

### Example API test (TC-10, finds DEF-04)

```js
test('TC-10 API: edit saves new values and keeps ID, date and position', async ({ request }) => {
  const original = await addOk(request, { url: uniqueUrl('tc10-a'), title: 'TC10 Before', tags: ['old'] });
  await addOk(request, { url: uniqueUrl('tc10-b'), title: 'TC10 Other', tags: [] });
  const orderBefore = await listIds(request);

  const changes = { url: uniqueUrl('tc10-edited'), title: 'TC10 After', tags: ['edited'] };
  const response = await request.put(`${API}/${original.id}`, { data: changes });
  expect(response.status()).toBe(200);

  expect(await getOne(request, original.id)).toEqual({
    id: original.id,
    createdAt: original.createdAt,
    ...changes,
  });
  expect(await listIds(request)).toEqual(orderBefore);
});
```

`addOk`, `getOne` and `listIds` are small helper functions in the same file.

## Setup & Run Instructions

Commands are for Windows PowerShell. The application must already be installed as described in SETUP-WINDOWS-MAC.md.

**1. Start the application with clean data** (window 1, application folder):

```powershell
npm.cmd run reset
$env:PORT = "3001"
npm.cmd start
```

**2. Run the tests** (window 2, `src` folder of this assignment):

```powershell
npm.cmd ci
$env:BASE_URL = "http://127.0.0.1:3001"
$env:APP_DIR = "C:\path\to\the\application"
npm.cmd test
```

`APP_DIR` is the Bookmark Manager folder, which the restart tests need. Google Chrome must be installed. To run one file, add its name: `npm.cmd test -- website`.

**3. View the report:**

```powershell
npx.cmd playwright show-report
```

| Setting | Default | Purpose |
|---|---|---|
| `BASE_URL` | `http://127.0.0.1:3001` | Address of the running application |
| `APP_DIR` | `..` | Application folder, used by the restart tests |
| `RESTART_PORT` | `3002` | Port for the restart tests' own copy of the application |

Reports: `reports/results.json` (structured), `playwright-report/index.html` (readable), `test-results/` (failure screenshots). To stop the application, press Ctrl+C in window 1.

## Design Decisions

- **One test at a time:** all tests share one database, so `workers` is set to 1. An earlier run used 4 workers.
- **Own data and cleanup:** most tests create a bookmark with a unique URL and delete it afterwards.
- **Separate database for restarts:** `restart.spec.js` starts its own copy of the application on port 3002 with a temporary database, then stops and restarts the real process.
- **Locators:** labels, roles and the documented `data-testid="bookmark-ID"`. IDs are used only to limit a search to the form or to find the empty message.
- **Assertions:** UI tests also check the saved data through the API. API tests check the status, the error code and the stored data.
- **Waiting:** Playwright's automatic waiting is used. There are no fixed delays.
- **One defect, few failures:** tests avoid known defects they are not meant to check. For example, TC-14 edits tags because title edits are affected by DEF-04.

## Troubleshooting

| Issue | Cause | Resolution |
|---|---|---|
| Chromium installation stayed at 100% | Known problem between older Playwright versions and Node.js 26 | Used the installed Chrome with `channel: 'chrome'` |
| Reset failed with "Database is in use or has a stale lock" | The PowerShell window was closed without stopping the application | Checked that the application had stopped, then removed only `data\challenge.sqlite.lock` |
| `delete-cancel.spec.js` failed with "strict mode violation" | The locator `/delete/i` also matched the Edit button, because the test bookmark's title contained "Delete" | Changed the locator to `/^delete/i` |

On Windows, stopping a process from a script ends it at once, so the application cannot remove its own lock file. `restart.spec.js` therefore removes the lock of its own temporary database after the process has ended.

## AI Interactions

### E-automation-01

- **Objective:** Automate the check that Cancel and Escape keep a bookmark (TC-12).
- **Assistant and context supplied:** Claude Opus 5.6, with the requirement and the output of the first run.
- **Prompt:** Shared the failing test output (no separate prompt text).
- **Relevant response:** Identified the failure as a mistake in its own locator, not a product defect, and suggested `/^delete/i`.
- **Decision and rationale:** Accepted. The error showed that two buttons matched, and after the change the test failed for the right reason.
- **What I checked and the result:** Made the change and reran the file. Both tests then failed for the expected reason: the bookmark was deleted (404 instead of 200).
- **Related evidence:** [delete-cancel.spec.js](../src/delete-cancel.spec.js), [defects.txt](../src/evidence/defects.txt)

### E-automation-02

- **Objective:** Make the test configuration safe for a shared database.
- **Assistant and context supplied:** Claude Opus 5.6, with `playwright.config.js` and the output of full run 1.
- **Prompt:** "Edit playwright.config.js"
- **Relevant response:** Set `workers` to 1, added screenshots on failure and changed the default address to port 3001.
- **Decision and rationale:** Accepted. All the tests share one database.
- **What I checked and the result:** Full run 2 reported "using 1 worker" and saved failure screenshots.
- **Related evidence:** [playwright.config.js](../src/playwright.config.js), [all-tests-run2.txt](../src/evidence/all-tests-run2.txt)

### E-automation-03

- **Objective:** Work around the browser installation that did not finish.
- **Assistant and context supplied:** Claude Opus 5.6, with a screenshot of the stuck installation.
- **Prompt:** "I need to get admin approvals for the version installation. That will take time. Can we downgrade it by any other method?"
- **Relevant response:** Suggested using the installed Chrome through the `channel` setting instead of changing the Node.js version.
- **Decision and rationale:** Accepted. It needed no administrator approval, and the example test then passed.
- **What I checked and the result:** The supplied smoke test passed with the new setting.
- **Related evidence:** [playwright.config.js](../src/playwright.config.js), [results.txt](../src/evidence/results.txt)

## Code Review

- The test code was drafted by an AI assistant. The API, website and restart tests were first run by the assistant on a simplified stand-in application, then by me on the supplied application.
- Every failure was compared with REQUIREMENTS.md and API.md. No expected result was changed to make a test pass.
- **Correction made:** the ambiguous Delete locator described in Troubleshooting.
- **My part:** I ran all the tests, read the results and applied the locator and configuration changes. AI wrote most of the code. I did not review every line in detail, and I am still learning to explain it.
