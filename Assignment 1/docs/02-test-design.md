# Test Design: Personal Bookmark Manager

> DRAFT. Complete every **[YOU]** item and remove this note before submission.

## Test Scenarios & Cases

26 cases: 13 UI, 9 API and 4 UI + API. All are automated. "REQ" is REQUIREMENTS.md and "API" is API.md. Status is from the final run on 23 December 2026.

| ID | Requirement | Level | Type | Preconditions / data | Steps | Expected result | Priority | Source | Status |
|---|---|---|---|---|---|---|---|---|---|
| TC-01 | FR01, FR02 | UI | Positive | Reset data. URL `https://example.com/tc01`, title `TC01 Notes`, tags `Alpha` and `Beta` | 1. Open the app. 2. Enter URL, title and both tags. 3. Save. | Bookmark is shown with title `TC01 Notes` and tags `alpha`, `beta`. API GET returns the same values. (List position is checked in TC-05.) | P1 | REQ FR01, FR02; API create | Pass |
| TC-02 | FR01 | UI | Positive | Free the stub URL `https://example.org/api-handbook` by temporarily giving bookmark 2 another URL; restore it afterwards | 1. Enter the URL and leave the title blank. 2. Leave the URL field. 3. Change the filled title to `My Handbook`. 4. Save. | Title fills with `API Handbook` and stays editable. The bookmark is saved as `My Handbook`. | P2 | REQ Title retrieval | Pass |
| TC-03 | FR01, FR11 | UI | Recovery | Reset data. URL `https://example.com/title-unavailable` | 1. Enter the URL and leave the title blank. 2. Leave the URL field. 3. Save without a title. | Message is exactly `Page title unavailable. You can enter a title yourself.` Save succeeds, the URL is the label, and the API returns title as an empty string. | P2 | REQ FR01; API title preview | Pass |
| TC-04 | FR02 | API | Edge | Reset data. URL `https://example.com/tc04`, tags `[" QA ","qa","Learning","","  "]` | 1. POST the bookmark. 2. GET it by ID. | 201. Stored tags are exactly `qa` and `learning`, with no blanks or duplicates. | P2 | REQ FR02; API validation | Pass |
| TC-05 | FR03 | UI + API | Positive | Reset data | 1. GET all bookmarks. 2. Open the app and read the list. | Both show IDs 20 to 1 in descending order. | P2 | REQ FR03, seed table | Fail (DEF-01) |
| TC-06 | FR04 | UI | Positive | Reset data. Tag `api` | 1. Filter by `api`. 2. Clear the filter. | Only bookmarks 19, 12, 6, 2 are shown, in that order. Clearing shows all 20. | P2 | REQ FR04, seed table | Pass |
| TC-07 | FR05 | UI + API | Positive | Reset data. Queries `SQLITE` (title only) and `sql-practice` (URL only) | 1. Search `SQLITE`. 2. Replace it with `sql-practice`. | Each search returns only bookmark 8. The URL search is checked in both the UI and the API. | P2 | REQ FR05, seed table | Fail (DEF-02) |
| TC-08 | FR04, FR05 | UI | Edge | Reset data. Search `design`, tag `learning` | 1. Search `design`. 2. Also filter by `learning`. | Search alone shows 3, 5, 18. Both together show only 3 and 5. | P2 | REQ FR05, seed table | Pass |
| TC-09 | FR05, FR11 | UI | Recovery | Reset data. Search `zzz-no-match` | 1. Search the text. 2. Clear the search. | A no-results message is shown with no bookmark cards. Clearing shows all 20. | P3 | REQ FR11 | Pass |
| TC-10 | FR03, FR06 | UI + API | Positive | A bookmark created for the test | 1. API: PUT a new URL, title and tags, then GET the bookmark and the list. 2. UI: edit a title, save, refresh. | New values are stored. `id`, `createdAt` and list position are unchanged. The new title is still shown after the refresh. | P1 | REQ FR03, FR06; API PUT | Fail (DEF-04) |
| TC-11 | FR06, FR09 | UI | Negative | A bookmark created for the test. URL `ftp://example.com/file` | 1. Edit the bookmark. 2. Replace the URL. 3. Save. | Clear URL error is shown. API GET shows the bookmark unchanged. | P1 | REQ FR06, FR09 | Pass |
| TC-12 | FR07 | UI | Negative | A bookmark created for the test | 1. Start delete, choose Cancel, refresh. 2. With another bookmark, start delete, press Escape, refresh. | Each time the dialog closes, the bookmark remains and no DELETE request is sent. | P1 | REQ FR07; API delete note | Fail (DEF-03) |
| TC-13 | FR07 | UI | Positive | A bookmark created for the test | 1. Start delete. 2. Confirm. | The bookmark leaves the list, the original 20 remain, and API GET for its ID returns 404. | P1 | REQ FR07 | Pass |
| TC-14 | FR05, FR08 | UI + API | Persistence | Separate temporary copy of the database. URL `https://example.com/tc14`, title `TC14 Restart`; also change the tags of bookmark 5 | 1. Create and edit. 2. Stop the process. 3. Start it with the same database and **no reset**. 4. GET both records. 5. Search `TC14 Restart` in the UI. | Both changes remain, with the same IDs and `createdAt` values. | P1 | REQ FR08 | Pass |
| TC-15 | FR09 | UI | Negative | Reset data. Empty URL | 1. Leave the URL empty. 2. Save. | Clear URL error is shown. The list and API still hold 20 bookmarks. | P1 | REQ FR09 | Pass |
| TC-16 | FR09 | API | Negative | Reset data. URL values: empty, `not-a-url`, `ftp://example.com/x`, `https://`, `https://example.com/a b`, number `123`, and missing | 1. POST each value. 2. GET all. | Each returns 400 with code `VALIDATION_ERROR` and a non-empty message. Still 20 bookmarks. | P1 | REQ FR09; API validation | Fail (DEF-05) |
| TC-17 | FR10 | API | Negative | A bookmark created for the test, then the same URL with surrounding spaces | 1. POST the duplicate. 2. GET all. | 409 with code `DUPLICATE_URL`. Nothing new is saved. | P1 | REQ FR10; API validation | Pass |
| TC-18 | FR11 | UI | Recovery | Separate temporary database with all 20 bookmarks deleted by API | 1. Open the app. 2. Add `https://example.com/tc18`. | An empty-library message is shown. After saving, it is replaced by the new bookmark. | P3 | REQ FR11 | Pass |
| TC-19 | FR06 | UI | Negative | A bookmark created for the test | 1. Edit URL, title and tags. 2. Cancel the edit. | The list and API GET show the bookmark unchanged. | P1 | REQ FR06 | Pass |
| TC-20 | FR11 | API | Boundary | Reset data. Two valid JSON bodies using a long title: one just under 32 KiB, one just over | 1. POST the smaller body. 2. POST the larger body. 3. GET all. | Smaller: 201. Larger: 413 with code `BODY_TOO_LARGE`, and it is not stored. | P3 | API body limit | Pass |
| TC-21 | FR10 | API | Edge | A bookmark created for the test, plus variants with an extra `/` and different letter case | 1. POST both variants. 2. PUT the bookmark with its own URL. 3. PUT another bookmark with the first one's URL. | Variants: 201 each. Own URL: 200. Another record's URL: 409, with that bookmark's URL unchanged. | P1 | REQ FR10; API validation | Pass |
| TC-22 | FR08 | API | Recovery | Separate temporary database with one bookmark deleted and one added | 1. Stop the app. 2. Run reset. 3. Start. 4. GET all. | Exactly the 20 records in `synthetic-data.json` are returned, including IDs and timestamps. | P2 | REQ FR08, seed table | Pass |
| TC-23 | FR06 | API | Edge | Reset data. Bookmark 2 (title `Service Testing`) | 1. PUT with only its existing URL. 2. GET bookmark 2. | 200. Title becomes `API Handbook` and tags become an empty list. | P2 | API PUT defaults; REQ stub table | Fail (DEF-04) |
| TC-24 | FR07 | API | Positive / negative | A bookmark created for the test | 1. DELETE it. 2. GET it. 3. DELETE it again. | 204 with an empty body, then 404 `NOT_FOUND` for both later requests. | P1 | API delete and ID rules | Pass |
| TC-25 | FR10, FR11 | UI | Negative | Reset data. URL `https://example.com/qa-guide`, title `Copy` | 1. Enter the values. 2. Save. | An actionable duplicate message is shown. Still 20 bookmarks. | P1 | REQ FR10 | Pass |
| TC-26 | FR02, FR04, FR05 | API | Edge | Reset data | 1. GET `?tag=%20API%20`. 2. GET `?tag=ap`. 3. GET `?q=GUIDE&tag=QA`. 4. GET `?q=a&q=b`. | 1: IDs 19, 12, 6, 2. 2: empty list. 3: ID 1 only. 4: 400 `VALIDATION_ERROR`. | P2 | API GET and query rules | Fail (DEF-06) |

## Requirement Traceability

| Requirement | UI cases | API cases | UI + API cases | Status |
|---|---|---|---|---|
| FR01 | TC-01, TC-02, TC-03 | - | - | Pass |
| FR02 | TC-01 | TC-04, TC-26 | - | Partly met: cleaning tags works, but tag matching is wrongly case-sensitive (DEF-06) |
| FR03 | - | - | TC-05, TC-10 | Fail (DEF-01) |
| FR04 | TC-06, TC-08 | TC-26 | - | Fail (DEF-06) |
| FR05 | TC-08, TC-09 | TC-26 | TC-07, TC-14 | Fail (DEF-02) |
| FR06 | TC-11, TC-19 | TC-23 | TC-10 | Fail (DEF-04) |
| FR07 | TC-12, TC-13 | TC-24 | - | Fail (DEF-03) |
| FR08 | - | TC-22 | TC-14 | Pass |
| FR09 | TC-11, TC-15 | TC-16 | - | Fail (DEF-05) |
| FR10 | TC-25 | TC-17, TC-21 | - | Pass |
| FR11 | TC-03, TC-09, TC-18, TC-25 | TC-20 | - | Pass |

## Test Data

- **Baseline:** the 20 records in `synthetic-data.json`. Their fields match the table in REQUIREMENTS.md.
- **New records:** reserved example domains only, with the case number in the URL so each record is easy to trace.
- **Title simulation:** `https://example.org/api-handbook` for success (after temporarily changing the URL of seed bookmark 2) and `https://example.com/title-unavailable` for failure.
- **Expected search and filter results:** calculated from the seed data using the rules in REQUIREMENTS.md, not copied from the application.
- **Reset:** stop the app, run `npm.cmd run reset`, then start it. TC-14, TC-18 and TC-22 use a separate temporary database on port 3002. TC-14 never resets between save and verification.
- **Boundary source:** the 32 KiB request body limit in API.md is the only documented size limit.

## Prioritization

- **P1:** add, edit, delete, persistence, validation and duplicates. A failure here loses data or stores wrong data.
- **P2:** tags, order, filter, search and title retrieval. A failure here makes bookmarks hard to find.
- **P3:** empty and no-result messages, and the request size limit. These are less frequent or have lower impact.

## AI Interactions

### E-design-01

- **Objective:** Design the website tests using the real field and button names.
- **Assistant and context supplied:** Claude Opus 5.6, with the page layout (`index.html`), the requirements and the defects found so far.
- **Prompt:** Shared the contents of `index.html`, as requested by the assistant (no separate prompt text).
- **Relevant response:** Proposed 14 website tests and 3 restart tests. Changed the TC-08 data from `api` + `qa` to `design` + `learning`, so that the known URL search defect (DEF-02) does not hide the result of the combined filter check.
- **Decision and rationale:** Accepted. [YOU: why, in one sentence]
- **What I checked and the result:** Ran all the tests after a reset. TC-08 passed, which shows that search and tag filter work together.
- **Related evidence:** [website.spec.js](../src/website.spec.js), [restart.spec.js](../src/restart.spec.js), [all-tests-run2.txt](../src/evidence/all-tests-run2.txt)

### E-design-02

- **Objective:** Cover the two designed cases that were not yet automated, including the only documented size limit.
- **Assistant and context supplied:** Claude Opus 5.6, with the output of full run 2, REQUIREMENTS.md and API.md.
- **Prompt:** Shared the full console output of run 2 (no separate prompt text).
- **Relevant response:** Proposed TC-20 with requests 100 bytes under and 100 bytes over 32 KiB, and TC-23 for an edit that sends only a URL. It left out a request of exactly 32 KiB, because API.md does not say whether that is allowed.
- **Decision and rationale:** Accepted. [YOU: why, in one sentence]
- **What I checked and the result:** Ran both in the final run. TC-20 passed. TC-23 failed because the title was not updated, which is DEF-04.
- **Related evidence:** [api-extra.spec.js](../src/api-extra.spec.js), [console.log](../src/reports/console.log)

## Design Review

**Known coverage gaps**

- The descending-ID tie-break for identical timestamps is not tested.
- A body of exactly 32 KiB is not tested, because the contract does not say whether the limit is inclusive.
- Malformed JSON, cross-origin writes and unexpected server errors (500) are not covered.
- An invalid or empty URL in an edit is tested in the UI (`ftp://`), but not directly through the API.
- The filter with a tag in capitals is automated in the API only. It was checked by hand in the UI (DEF-06).
- Only Google Chrome was used.

**Changes made while building the tests**

- TC-01 no longer checks list position. TC-05 covers it, so one defect does not fail two unrelated cases.
- TC-08 uses data that is not affected by DEF-02.
- TC-14 edits tags instead of a title, so it is not affected by DEF-04.
- Several cases now create their own bookmark instead of changing a seed record.
- TC-20 and TC-23 were automated last, so that every designed case has a result.
