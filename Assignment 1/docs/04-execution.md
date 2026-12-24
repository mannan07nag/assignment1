# Execution: Personal Bookmark Manager

> DRAFT. Complete every **[YOU]** item and remove this note before submission.

## Execution Environment

| Item | Value |
|---|---|
| Application | Bookmark Manager 1.0.0, challenge mode, 20-record dataset |
| Address | http://127.0.0.1:3001 |
| Operating system | Windows 11 Enterprise 10.0.26300 |
| Node.js | v26.15.1 |
| Playwright | 1.56.1 |
| Browser | Google Chrome 159.0.8154.108 |
| Final run started | 23 December 2026, 23:08:42 IST (UTC+05:30) |
| Command | `npm.cmd test` (all UI and API tests in one run, 1 worker, no retries) |
| Exit code | 1, because some tests failed |

**Reset procedure:** stop the application with Ctrl+C, run `npm.cmd run reset`, then `npm.cmd start`.

## Results

**Final run: 32 tests, 21 passed and 11 failed.** By case, 19 of 26 passed and 7 failed. No case is blocked or not run. All 11 failures are linked to six product defects.

Evidence for every row: [console.log](../src/reports/console.log), [results.json](../src/reports/results.json) and the [HTML report](../src/playwright-report/index.html).

### Results by case (automated)

| Case | Requirement | Expected | Actual | Status | Defect |
|---|---|---|---|---|---|
| TC-01 | FR01, FR02 | Bookmark is shown with title `TC01 Notes` and tags `alpha`, `beta`. API GET returns the same values. (List position is checked in TC-05.) | As expected | Pass | - |
| TC-02 | FR01 | Title fills with `API Handbook` and stays editable. The bookmark is saved as `My Handbook`. | As expected | Pass | - |
| TC-03 | FR01, FR11 | Message is exactly `Page title unavailable. You can enter a title yourself.` Save succeeds, the URL is the label, and the API returns title as an empty string. | As expected | Pass | - |
| TC-04 | FR02 | 201. Stored tags are exactly `qa` and `learning`, with no blanks or duplicates. | As expected | Pass | - |
| TC-05 | FR03 | Both show IDs 20 to 1 in descending order. | Oldest first, IDs 1 to 20, in both UI and API | Fail | DEF-01 |
| TC-06 | FR04 | Only bookmarks 19, 12, 6, 2 are shown, in that order. Clearing shows all 20. | As expected | Pass | - |
| TC-07 | FR05 | Each search returns only bookmark 8. The URL search is checked in both the UI and the API. | The title search works. The URL search finds nothing in the UI or API | Fail | DEF-02 |
| TC-08 | FR04, FR05 | Search alone shows 3, 5, 18. Both together show only 3 and 5. | As expected | Pass | - |
| TC-09 | FR05, FR11 | A no-results message is shown with no bookmark cards. Clearing shows all 20. | As expected | Pass | - |
| TC-10 | FR03, FR06 | New values are stored. `id`, `createdAt` and list position are unchanged. The new title is still shown after the refresh. | The new URL and tags are saved, but the title returns to its old value | Fail | DEF-04 |
| TC-11 | FR06, FR09 | Clear URL error is shown. API GET shows the bookmark unchanged. | As expected | Pass | - |
| TC-12 | FR07 | Each time the dialog closes, the bookmark remains and no DELETE request is sent. | The bookmark is deleted after both Cancel and Escape | Fail | DEF-03 |
| TC-13 | FR07 | The bookmark leaves the list, the original 20 remain, and API GET for its ID returns 404. | As expected | Pass | - |
| TC-14 | FR05, FR08 | Both changes remain, with the same IDs and `createdAt` values. | As expected | Pass | - |
| TC-15 | FR09 | Clear URL error is shown. The list and API still hold 20 bookmarks. | As expected | Pass | - |
| TC-16 | FR09 | Each returns 400 with code `VALIDATION_ERROR` and a non-empty message. Still 20 bookmarks. | The empty URL is accepted (201) and saved. The other six values are rejected correctly | Fail | DEF-05 |
| TC-17 | FR10 | 409 with code `DUPLICATE_URL`. Nothing new is saved. | As expected | Pass | - |
| TC-18 | FR11 | An empty-library message is shown. After saving, it is replaced by the new bookmark. | As expected | Pass | - |
| TC-19 | FR06 | The list and API GET show the bookmark unchanged. | As expected | Pass | - |
| TC-20 | FR11 | Smaller: 201. Larger: 413 with code `BODY_TOO_LARGE`, and it is not stored. | As expected | Pass | - |
| TC-21 | FR10 | Variants: 201 each. Own URL: 200. Another record's URL: 409, with that bookmark's URL unchanged. | As expected | Pass | - |
| TC-22 | FR08 | Exactly the 20 records in `synthetic-data.json` are returned, including IDs and timestamps. | As expected | Pass | - |
| TC-23 | FR06 | 200. Title becomes `API Handbook` and tags become an empty list. | Tags are cleared, but the title is not changed to API Handbook | Fail | DEF-04 |
| TC-24 | FR07 | 204 with an empty body, then 404 `NOT_FOUND` for both later requests. | As expected | Pass | - |
| TC-25 | FR10, FR11 | An actionable duplicate message is shown. Still 20 bookmarks. | As expected | Pass | - |
| TC-26 | FR02, FR04, FR05 | 1: IDs 19, 12, 6, 2. 2: empty list. 3: ID 1 only. 4: 400 `VALIDATION_ERROR`. | Tags in capitals find nothing. The part-tag and repeated-parameter checks are correct | Fail | DEF-06 |

### Report test names

| Case | Report test name | Outcome |
|---|---|---|
| TC-01 | TC-01 UI: add a bookmark with a title and two tags | Pass |
| TC-02 | TC-02 UI: a retrieved title is filled in and can be changed | Pass |
| TC-03 | TC-03 UI: a bookmark can be saved when no title is found | Pass |
| TC-04 | TC-04 API: tags are trimmed, lowercased and deduplicated | Pass |
| TC-05 | TC-05 API: bookmarks are returned newest first | Fail |
| TC-05 | TC-05 UI: bookmarks are shown newest first | Fail |
| TC-06 | TC-06 UI: filter by tag, then clear the filter | Pass |
| TC-07 | TC-07 UI: search finds a title in any letter case | Pass |
| TC-07 | TC-07 UI: search finds a bookmark by its URL | Fail |
| TC-07 | TC-07 API: search finds a bookmark by its URL | Fail |
| TC-08 | TC-08 UI: search and tag filter work together | Pass |
| TC-09 | TC-09 UI: no results shows a message, and Clear brings the list back | Pass |
| TC-10 | TC-10 UI: an edited title is still there after a refresh | Fail |
| TC-10 | TC-10 API: edit saves new values and keeps ID, date and position | Fail |
| TC-11 | TC-11 UI: an edit with an invalid URL is rejected | Pass |
| TC-12 | TC-12 UI: Cancel keeps the bookmark | Fail |
| TC-12 | TC-12 UI: Escape keeps the bookmark | Fail |
| TC-13 | TC-13 UI: confirming the delete removes the bookmark | Pass |
| TC-14 | TC-14 UI + API: changes are still there after the app restarts | Pass |
| TC-15 | TC-15 UI: an empty URL is rejected | Pass |
| TC-16 | TC-16 API: invalid URLs are rejected and not saved | Fail |
| TC-17 | TC-17 API: a duplicate URL is rejected and not saved | Pass |
| TC-18 | TC-18 UI: an empty library shows a message, and adding a bookmark replaces it | Pass |
| TC-19 | TC-19 UI: cancelling an edit changes nothing | Pass |
| TC-20 | TC-20 API: a request just under 32 KiB is accepted and one just over is rejected | Pass |
| TC-21 | TC-21 API: only an exact URL match counts as a duplicate | Pass |
| TC-22 | TC-22 API: reset brings back the original 20 bookmarks | Pass |
| TC-23 | TC-23 API: an edit with only a URL retrieves the title and clears the tags | Fail |
| TC-24 | TC-24 API: a deleted bookmark is gone | Pass |
| TC-25 | TC-25 UI: a duplicate URL is rejected | Pass |
| TC-26 | TC-26 API: tag filter is exact, ignores case and combines with search | Fail |

### Manual checks

| Case | Result | Evidence |
|---|---|---|
| TC-15 Empty URL | Pass. Message shown: "Enter a valid HTTP or HTTPS URL." | [TC-15-FR09-empty-url-pass.png](../src/evidence/TC-15-FR09-empty-url-pass.png) |
| TC-25 Duplicate URL | Pass. Message shown: "This URL is already saved. Edit the existing bookmark or use another URL." | [TC-25-FR10-duplicate-pass.png](../src/evidence/TC-25-FR10-duplicate-pass.png) |

All six defects were also confirmed by hand.

### Earlier runs

| Run | Time (23 December 2026) | Result | Evidence |
|---|---|---|---|
| API tests | about 22:06 IST | 4 passed, 4 failed | [api-rules-run1.txt](../src/evidence/api-rules-run1.txt) |
| Full run 1 | 22:19 IST | 5 passed, 8 failed, 4 workers | [all-tests-run1.txt](../src/evidence/all-tests-run1.txt) |
| Full run 2 | 23:03 IST | 20 passed, 10 failed, 1 worker | [all-tests-run2.txt](../src/evidence/all-tests-run2.txt) |

## Defect Investigation

For each failure I compared the result with REQUIREMENTS.md and API.md, checked the page and the API separately, and repeated the check after a reset.

- **DEF-02:** a search for `api` with the tag `qa` did not show Service Testing. The tag filter alone found it, so the record existed. Searching `sql-practice`, which appears only in a URL, found nothing. This showed that search ignores URLs, and that the combined filter was not the cause.
- **DEF-03:** the automated test recorded the page's network requests and showed that a DELETE request is sent after Cancel and after Escape.
- **DEF-04:** the page showed the new title until it was refreshed. The API confirmed that the old title was still stored.
- **DEF-05:** the page rejects an empty URL but the API does not, so the problem is in the API validation.
- **Test problem, not a defect:** the first run of `delete-cancel.spec.js` failed because its locator matched two buttons. The test was corrected and rerun.
- **Environment:** the browser installation and database lock problems are described in [03-automation.md](03-automation.md). The defects were found on Node.js v26.15.1, not the verified 22.23.2.

## Defects & Retests

### DEF-01: Bookmarks are listed oldest first

- **Requirement:** FR03 (TC-05)
- **Severity:** Medium. No data is lost, but new bookmarks appear at the bottom and are hard to find.
- **Preconditions:** Application running on port 3001, reset to the original 20 bookmarks.
- **Steps:**
  1. Open http://127.0.0.1:3001 and look at the order of the list.
  2. Open http://127.0.0.1:3001/api/bookmarks and look at the order of the IDs.
- **Expected:** Newest first, IDs 20 to 1.
- **Actual:** Oldest first, IDs 1 to 20, in both the page and the API.
- **Test output** (shortened, full run 2, 23:03 IST):

```text
TC-05 API: bookmarks are returned newest first
- Expected: 20, 19, 18, 17 ... 3, 2, 1
+ Received: 1, 2, 3, 4 ... 18, 19, 20
```

- **Evidence:** [DEF-01-FR03-page-order.png](../src/evidence/DEF-01-FR03-page-order.png), [DEF-01-FR03-api-order.png](../src/evidence/DEF-01-FR03-api-order.png), [DEF-01-FR03-after-reset.png](../src/evidence/DEF-01-FR03-after-reset.png)
- **Reproduction retest:** Same result after a reset, automated full run 1, 23 December 2026, 22:19 IST ([all-tests-run1.txt](../src/evidence/all-tests-run1.txt)), and again in the final run.
- **Fix retest:** Not available. No corrected build was supplied.

### DEF-02: Search does not find bookmarks by URL

- **Requirement:** FR05 (TC-07)
- **Severity:** High. A main search function does not work, and users are wrongly told there are no matches.
- **Preconditions:** Application running on port 3001, reset to the original 20 bookmarks.
- **Steps:**
  1. Type `sql-practice` in Search and click Apply.
  2. Click Clear, type `api` in Search and click Apply.
  3. Open http://127.0.0.1:3001/api/bookmarks?q=sql-practice.
- **Expected:** Step 1 shows SQLite Query Practice. Step 2 includes Service Testing. Step 3 returns bookmark 8.
- **Actual:** Step 1 shows "No matching bookmarks". Step 2 does not include Service Testing. Step 3 returns an empty list.
- **Test output** (shortened, full run 2, 23:03 IST):

```text
TC-07 API: search finds a bookmark by its URL   (?q=sql-practice)
- Expected: [8]
+ Received: []
```

- **Evidence:** [DEF-02-FR05-sql-practice.png](../src/evidence/DEF-02-FR05-sql-practice.png), [DEF-02-FR05-api-search.png](../src/evidence/DEF-02-FR05-api-search.png), [DEF-02-FR05-api-with-qa.png](../src/evidence/DEF-02-FR05-api-with-qa.png), [DEF-02-FR05-api-result.png](../src/evidence/DEF-02-FR05-api-result.png)
- **Reproduction retest:** Same result after a reset, automated full run 1, 23 December 2026, 22:19 IST ([all-tests-run1.txt](../src/evidence/all-tests-run1.txt)), and again in the final run.
- **Fix retest:** Not available. No corrected build was supplied.

### DEF-03: Cancel and Escape in the delete dialog still delete the bookmark

- **Requirement:** FR07 (TC-12)
- **Severity:** Critical. The user loses data after choosing not to delete.
- **Preconditions:** Application running on port 3001, reset to the original 20 bookmarks.
- **Steps:**
  1. Click Delete on QA Guide, then click Cancel. Refresh the page.
  2. Click Delete on Service Testing, then press Escape. Refresh the page.
- **Expected:** The dialog closes and both bookmarks remain. No delete request is sent.
- **Actual:** Both bookmarks are deleted: the count was 19 after Cancel and 18 after Escape. The page sends a DELETE request, and the API then returns 404 for the bookmark.
- **Test output** (shortened, full run 2, 23:03 IST):

```text
TC-12 UI: Cancel keeps the bookmark
Error: no delete request should be sent
+ Received: "http://127.0.0.1:3001/api/bookmarks/31"
Error: bookmark should still be saved
  Expected: 200
  Received: 404
```

- **Evidence:** [DEF-03-FR07-1-before.png](../src/evidence/DEF-03-FR07-1-before.png), [DEF-03-FR07-2-dialog.png](../src/evidence/DEF-03-FR07-2-dialog.png), [DEF-03-FR07-3-after-cancel.png](../src/evidence/DEF-03-FR07-3-after-cancel.png), [DEF-03-FR07-4-after-esc.png](../src/evidence/DEF-03-FR07-4-after-esc.png), [DEF-03-FR07-5-api.png](../src/evidence/DEF-03-FR07-5-api.png)
- **Reproduction retest:** Same result after a reset, automated full run 1, 23 December 2026, 22:19 IST ([all-tests-run1.txt](../src/evidence/all-tests-run1.txt)), and again in the final run.
- **Fix retest:** Not available. No corrected build was supplied.

### DEF-04: An edited title is not saved

- **Requirement:** FR06 (TC-10, TC-23)
- **Severity:** High. The page shows the new title at first, so the user believes it was saved.
- **Preconditions:** Application running on port 3001, reset to the original 20 bookmarks.
- **Steps:**
  1. Click Edit on Design Notebook.
  2. Change the title to `Edited Notebook` and save.
  3. Refresh the page.
- **Expected:** The title is still Edited Notebook.
- **Actual:** The title shows Edited Notebook after saving, then returns to Design Notebook after the refresh. The API returns 200 for the edit and saves the URL and tags, but not the title.
- **Test output** (shortened, full run 2, 23:03 IST):

```text
TC-10 UI: an edited title is still there after a refresh
  Expected substring: "tc10 after"
  Received string:    "tc10 before..."
```

- **Evidence:** [DEF-04-FR06-after-refresh.png](../src/evidence/DEF-04-FR06-after-refresh.png), [api-rules-run1.txt](../src/evidence/api-rules-run1.txt)
- **Reproduction retest:** Same result after a reset, automated full run 1, 23 December 2026, 22:19 IST ([all-tests-run1.txt](../src/evidence/all-tests-run1.txt)), and again in the final run.
- **Fix retest:** Not available. No corrected build was supplied.

### DEF-05: The API accepts and saves an empty URL

- **Requirement:** FR09 (TC-16)
- **Severity:** Medium. Bad data can be saved through the API, but the page blocks an empty URL (TC-15 passed).
- **Preconditions:** Application running on port 3001, reset to the original 20 bookmarks.
- **Steps:**
  1. Send POST /api/bookmarks with `{"url":"","title":"Empty URL","tags":[]}`.
- **Expected:** 400 with code `VALIDATION_ERROR`, and nothing is saved.
- **Actual:** 201. The bookmark is saved with an empty URL.
- **Test output** (shortened, full run 2, 23:03 IST):

```text
TC-16 API: invalid URLs are rejected and not saved
Error: URL value: ""
  Expected: 400
  Received: 201
```

- **Evidence:** [DEF-05-FR09-empty-url-api.png](../src/evidence/DEF-05-FR09-empty-url-api.png), [api-rules-run1.txt](../src/evidence/api-rules-run1.txt)
- **Reproduction retest:** Same result after a reset, automated full run 1, 23 December 2026, 22:19 IST ([all-tests-run1.txt](../src/evidence/all-tests-run1.txt)), and again in the final run.
- **Fix retest:** Not available. No corrected build was supplied.

### DEF-06: The tag filter finds nothing when the tag is typed in capitals

- **Requirement:** FR02, FR04 (TC-26)
- **Severity:** Medium. Users are wrongly told there are no matches, but lowercase works.
- **Preconditions:** Application running on port 3001, reset to the original 20 bookmarks.
- **Steps:**
  1. Filter by `qa`.
  2. Click Clear, then filter by `QA`.
- **Expected:** Both show the same 10 bookmarks.
- **Actual:** `qa` shows 10 bookmarks. `QA` shows 0 and "No matching bookmarks".
- **Test output** (shortened, full run 2, 23:03 IST):

```text
TC-26 API: tag filter is exact, ignores case and combines with search
Error: tag API
- Expected: [2, 6, 12, 19]
+ Received: []
```

- **Evidence:** [DEF-06-FR04-lowercase-tag.png](../src/evidence/DEF-06-FR04-lowercase-tag.png), [DEF-06-FR04-capital-tag.png](../src/evidence/DEF-06-FR04-capital-tag.png), [api-rules-run1.txt](../src/evidence/api-rules-run1.txt)
- **Reproduction retest:** Same result after a reset, automated full run 1, 23 December 2026, 22:19 IST ([all-tests-run1.txt](../src/evidence/all-tests-run1.txt)), and again in the final run.
- **Fix retest:** Not available. No corrected build was supplied.

## AI Interactions

### E-execution-01

- **Objective:** Find out why a bookmark was missing from a combined search.
- **Assistant and context supplied:** Claude Opus 5.6, with a screenshot of the search result.
- **Prompt:** "Service testing is not visible."
- **Relevant response:** Suggested that search ignores URLs, and gave four checks to confirm it or rule it out.
- **Decision and rationale:** Accepted. [YOU: why, in one sentence]
- **What I checked and the result:** Ran the four checks. The tag filter worked, and both the page and the API failed to find a bookmark by URL. Recorded as DEF-02.
- **Related evidence:** [DEF-02-FR05-sql-practice.png](../src/evidence/DEF-02-FR05-sql-practice.png), [DEF-02-FR05-api-result.png](../src/evidence/DEF-02-FR05-api-result.png)

### E-execution-02

- **Objective:** Decide which failures in the first API run were product defects.
- **Assistant and context supplied:** Claude Opus 5.6, with the full console output.
- **Prompt:** "Got this" (with the console output attached)
- **Relevant response:** Linked one failure to DEF-02 and identified three possible new defects, each with a check to do by hand first.
- **Decision and rationale:** Accepted. [YOU: why, in one sentence]
- **What I checked and the result:** Confirmed all three by hand and recorded them as DEF-04, DEF-05 and DEF-06. I also saw that the edited title appears to be saved until the page is refreshed, which the API test had not shown.
- **Related evidence:** [api-rules-run1.txt](../src/evidence/api-rules-run1.txt), [DEF-04-FR06-after-refresh.png](../src/evidence/DEF-04-FR06-after-refresh.png), [DEF-05-FR09-empty-url-api.png](../src/evidence/DEF-05-FR09-empty-url-api.png), [DEF-06-FR04-capital-tag.png](../src/evidence/DEF-06-FR04-capital-tag.png)

## Known Limitations

- No case is blocked or not run.
- Tests were run only on Windows 11 with Google Chrome and Node.js v26.15.1.
- On Windows, the automated restart test ends the process at once instead of using Ctrl+C.
- The descending-ID rule for identical timestamps and a request of exactly 32 KiB were not tested.
- Malformed JSON, cross-origin writes and server errors (500) were not tested.
- CI was not provided, so it was not run.
- No corrected build was supplied, so no fix was verified.
