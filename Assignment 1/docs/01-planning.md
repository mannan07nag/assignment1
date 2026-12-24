# Planning: Personal Bookmark Manager

## Problem Understanding

**Users and problem:** People save useful web links but struggle to find them later. The application lets a single user save, tag, list, search, filter, edit and delete bookmarks.

**In scope:** Functional UI and API testing of FR01-FR11 on a locally isolated copy of the application, including persistence across an application restart.

**Out of scope:** Authentication, collaboration, link-validity background jobs, performance testing and security penetration testing.

**Main product risks:**

- Bookmarks are lost or changed incorrectly by edit, delete or restart.
- Invalid or duplicate URLs are handled differently from the specification.
- Search, filter or tag matching hides bookmarks the user expects to find.
- A title retrieval failure prevents the user from saving.

## Requirement Breakdown

Sources: REQUIREMENTS.md (approved expected behavior) and API.md (REST contract).

| ID | Confirmed rule | Source |
|---|---|---|
| FR01 | URL required, title optional. A blank title triggers simulated retrieval; only three exact URLs succeed. On failure show "Page title unavailable. You can enter a title yourself.", store an empty title and display the URL. A user-entered title takes precedence. | REQUIREMENTS FR01, Title retrieval; API title-preview |
| FR02 | Multiple optional tags. Trim, lowercase, remove blanks and duplicates. | REQUIREMENTS FR02; API Validation |
| FR03 | Newest created first, then descending ID. Editing does not change the order. | REQUIREMENTS FR03; API GET |
| FR04 | Exact tag match, ignoring case. The filter can be cleared. | REQUIREMENTS FR04; API GET |
| FR05 | Case-insensitive partial match on title or URL. Search and tag filter both apply. Query edges are trimmed. | REQUIREMENTS FR05; API GET |
| FR06 | Edit URL, title and tags with validation. Cancel changes nothing. PUT keeps `id` and `createdAt`; omitted title is retrieved and omitted tags become empty. | REQUIREMENTS FR06; API PUT |
| FR07 | Confirmation required. Cancel and Escape keep the bookmark and send no request. API DELETE returns 204. | REQUIREMENTS FR07; API DELETE |
| FR08 | Changes survive a restart. Reset restores the exact 20 seed records. | REQUIREMENTS FR08 |
| FR09 | Accept only absolute HTTP(S) URLs with a hostname and no embedded whitespace, after trimming. Otherwise 400 VALIDATION_ERROR. | REQUIREMENTS FR09; API Validation |
| FR10 | Reject an exact, case-sensitive match of the trimmed URL with 409 DUPLICATE_URL. No wider normalization. A record can keep its own URL on edit. | REQUIREMENTS FR10; API Validation |
| FR11 | Show empty-library, no-results and understandable error feedback. | REQUIREMENTS FR11; API errors |

## Test Strategy

**Levels**

- **API:** field rules, normalization, status codes, error bodies, ordering and stored data.
- **UI:** user workflows, messages, confirmation dialog, filtering and search.
- **UI + API:** persistence across a real process stop and start.

**Framework:** Playwright with JavaScript for both UI and API tests, extending the supplied starter project.

**Priorities**

- **P1:** data loss or core workflow failure (add, edit, delete, persistence, validation, duplicates).
- **P2:** finding bookmarks (list order, tags, search, filter) and title retrieval fallback.
- **P3:** empty and no-result messages.

**Environment:** Bookmark Manager 1.0.0 in challenge mode at `http://127.0.0.1:3001`, verified by the package authors with Node.js 22.23.2. The same base URL is used for smoke and automated tests. Tests were run on Windows 11 Enterprise with Node.js v26.15.1 and the installed Google Chrome 159. This differs from the recommended Node.js version, which needed administrator approval; v26.15.1 is above the documented minimum of 22.13.

**Data:** the 20 supplied synthetic bookmarks, the supplied title-fetch stubs, and synthetic URLs on reserved example domains. No live third-party pages and no personal data.

**Isolation:** stop the application, reset, then start it before each full run. Each test removes the data it adds, and tests run one at a time. Restart, reset and empty-library tests use their own copy of the application with a temporary database. Do not reset between save and verification in the persistence scenario.

**Entry criteria**

- The application starts and the 20 seed bookmarks are visible.
- Stop, reset and restart each work once manually.
- Requirements and API contract have been read, and conflicts raised.

**Exit criteria**

- At least 15 cases cover FR01-FR11, and at least 12 are automated (6 or more UI, 4 or more API).
- Every case is recorded as Pass, Fail, Blocked or Not run, with evidence.
- Every failure is classified as a product, test or environment problem.
- Product defects are reproduced after a reset. Target: at least three, reported honestly if fewer are found.

**Traceability matrix**

26 cases: 13 UI, 9 API and 4 UI + API. All are automated. Full cases are in [02-test-design.md](02-test-design.md). Status is from the final run on 23 December 2026.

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

## Risks, Assumptions & Questions

**Confirmed decisions**

- REQUIREMENTS.md and API.md are the source of expected results. Actual application behavior is not.
- Port 3001 is used throughout. API.md shows 3000 because that is the unconfigured default.
- The only documented size limit is the 32 KiB request body. No URL, title or tag-count limits are assumed.
- All three URLs with a simulated title are already in the seed data. Tests that save one must first remove the seed record, or they will correctly get a duplicate error.
- A browser refresh is not an application restart.

**Assumptions**

- Where no exact message is documented, a UI test checks that a relevant message is visible, not its exact wording.
- Deleting all seed bookmarks is a valid way to reach the empty library state.

**Questions and answers**

| Question | Answer |
|---|---|
| Where do the test project and reports go? The checklist and the GitLab guide differ. | Resolved by the repository README: documents in `docs/`, everything else in `src/`. |
| What is the deadline? | 24 December 2026. |
| Is the demo needed as a link, a file or both? | Not confirmed. Provided as a link, as the assignment guide asks. |
| Is a request body of exactly 32 KiB accepted? | Open. Only sizes just under and just over the limit were tested. |

**Risks and blockers**

| Item | Effect | Response |
|---|---|---|
| Windows setup is not verified by the package authors | Setup may fail | Run setup first; report blockers with the exact error |
| All tests share one local database | Tests may affect each other | Restore known data for each test and run with one worker |
| Reset requires the app to be stopped | Slow or awkward between tests | Clean up through the API after each test, and use a separate temporary database for restart and reset tests |
| The descending-ID tie-break needs two records with the same timestamp | Cannot be triggered reliably through the API | Record as a coverage gap |

## AI Interactions

### E-planning-01

- **Objective:** Draft the test plan and find gaps in the assignment instructions.
- **Assistant and context supplied:** Claude Opus 5.6, with the assignment guide, FAQs, best practices guide and submission guide.
- **Prompt:** "Here are the project details. Help me make the project and guide me step by step."
- **Relevant response:** Drafted this plan with 18 candidate cases, and flagged a conflict between the two guides on repository structure.
- **Decision and rationale:** Accepted as a first draft, to be corrected once the starter package was available. It marked unknown rules as open items instead of guessing them.
- **What I checked and the result:** The guides disagreed about where the project belongs. I checked the README in the GitLab repository, which settled it: documents in `docs/`, everything else in `src/`.
- **Related evidence:** The Requirement Breakdown and Questions and answers sections of this document

### E-planning-02

- **Objective:** Replace the open items in the draft plan with confirmed rules.
- **Assistant and context supplied:** Claude Opus 5.6, with REQUIREMENTS.md, API.md, README.md, the setup guide, the submission checklist, the seed data and VERIFICATION.md.
- **Prompt:** Supplied the package documents in response to the open items in the draft plan (no separate prompt text).
- **Relevant response:** Filled in the rules for FR01-FR11, and pointed out that all three simulated-title URLs already exist in the seed data.
- **Decision and rationale:** Accepted. Each rule names its source, so it can be checked.
- **What I checked and the result:** I ran the tests based on these rules. On 24 December 2026 the assistant also compared TC-08, TC-12 and TC-21 with REQUIREMENTS.md, and they matched. I did not compare every rule separately myself.
- **Related evidence:** The Requirement Breakdown and Questions and answers sections of this document

## Planning Outcome

- Replaced the unconfirmed items in the first draft with rules from REQUIREMENTS.md and API.md.
- Increased the planned cases from 18 to 26, all of which are now automated. The additions cover cancelled edit, request size, near-duplicate URLs, reset, PUT defaults, API delete, duplicate feedback in the UI and API query rules.
- Changed the planned language from TypeScript to JavaScript.
- Moved the test project and reports to `src/`, as the repository README requires.
