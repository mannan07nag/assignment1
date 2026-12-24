# Review: Personal Bookmark Manager

> DRAFT. Complete every **[YOU]** item and remove this note before submission.

## Review Scope

- **Requirements:** FR01 to FR11 in REQUIREMENTS.md, and the API contract in API.md.
- **Tests:** the 26 cases in [02-test-design.md](02-test-design.md).
- **Automation:** six test files, 31 tests, and the Playwright configuration.
- **Results:** three full runs, the first API run and six defect reports.

## Findings

| ID | Finding | Severity | Evidence | Decision | Action | Verification |
|---|---|---|---|---|---|---|
| R-01 | The Delete locator matched two buttons, so TC-12 failed for the wrong reason | High | Error "strict mode violation" in the first run | Accepted | Changed `/delete/i` to `/^delete/i` | TC-12 then failed because the bookmark was really deleted (404) |
| R-02 | Four tests ran at once on one shared database, so tests could affect each other | Medium | Full run 1 output: "using 4 workers" | Accepted | Set `workers` to 1 | Full run 2 output: "using 1 worker" |
| R-03 | TC-08 used data affected by DEF-02, which would hide the result of the combined filter | Medium | The manual search for `api` with `qa` missed Service Testing | Accepted | Changed the data to `design` with `learning` | TC-08 passed in full run 2 and the final run |
| R-04 | TC-20 and TC-23 had no result | Medium | 24 of 26 cases were automated after full run 2 | Accepted | Added `api-extra.spec.js` | Both ran in the final run |
| R-05 | Helper code for creating, reading and removing bookmarks is repeated in several test files | Low | `api-rules`, `api-extra` and `website` test files | Deferred | None. A change would need another final run, because the reports must match the submitted code | Not applicable. Recorded as an improvement |
| R-06 | The defect notes linked DEF-02 to TC-08, which passes, and left out TC-23 and FR02 | Low | Comparison of the notes with the final results | Accepted | Corrected DEF-02, DEF-04 and DEF-06 | Compared with the results table in [04-execution.md](04-execution.md) |
| R-07 | An edit with an empty URL is not tested through the API, although DEF-05 shows that the API accepts an empty URL when adding | Medium | [02-test-design.md](02-test-design.md), coverage gaps | Accepted as a gap | None before submission | Not applicable. Listed as an open risk |

## Accepted Feedback

- **R-01** made the test check the right thing. Without it, a mistake in the test could have been reported as a product defect.
- **R-02** made the results more reliable.
- **R-03** let one test check the combined filter without being affected by a different defect.
- **R-04** gave every designed case a result.

## Modified/Rejected Feedback

- **R-05, shared helper file:** not applied. The suggestion was useful, but it changes how the tests are organised, not what they check, and it would need another final run.
- **Node.js 22.23.2:** the first suggestion was to replace Node.js v26.15.1. It was changed because the installation needed administrator approval. The installed Chrome was used instead.
- [YOU: anything else you changed or rejected, or delete this line]

## False Positives / Misses

- **Wrong locator:** the AI-written `/delete/i` locator matched the Edit button as well (R-01).
- **Wrong advice on Node.js:** the assistant first said that Node.js v26 would be fine. The browser installation then stopped at 100% because of a known problem with older Playwright versions.
- **Wrong folder:** the assistant assumed that the starter project had a `tests` folder. The tests are in the project root.
- **Missed detail:** the API test showed that an edited title was not stored, but not that the page shows it as saved until a refresh. That was found by hand.

## AI Interactions

### E-review-01

- **Objective:** Check whether the automation project was ready to submit.
- **Assistant and context supplied:** Claude Opus 5.6, with the test files and the final results.
- **Prompt:** "Does the Project mention of uploading the repository too? In that case, do we have a playwright automation framework ready?"
- **Relevant response:** Confirmed that the project met the requirements, and recommended moving repeated helper code into one shared file.
- **Decision and rationale:** Deferred. The change would have needed another final run without improving what the tests check. [YOU: confirm or change this reason]
- **What I checked and the result:** [YOU: what you looked at in the test files]
- **Related evidence:** Finding R-05, [src folder](../src)

### E-review-02

- **Objective:** Check that the defect notes matched the final results.
- **Assistant and context supplied:** Claude Opus 5.6, with the full text of the defect notes.
- **Prompt:** "Edit the defect.txt accordingly"
- **Relevant response:** Corrected the case and requirement IDs for DEF-02, DEF-04 and DEF-06, and added the final run to each defect. Steps, results and severities were not changed.
- **Decision and rationale:** Accepted. [YOU: why, in one sentence]
- **What I checked and the result:** [YOU: what you compared before replacing the file]
- **Related evidence:** Finding R-06, [defects.txt](../src/evidence/defects.txt)

## Final Readiness Check

| Requirement | Status |
|---|---|
| FR01 Add and title retrieval | Pass |
| FR02 Tags | Partly met: tags are cleaned correctly, but matching is wrongly case-sensitive (DEF-06) |
| FR03 List order | Fail (DEF-01) |
| FR04 Tag filter | Fail (DEF-06) |
| FR05 Search | Fail (DEF-02) |
| FR06 Edit | Fail (DEF-04) |
| FR07 Delete | Fail (DEF-03) |
| FR08 Persistence and reset | Pass |
| FR09 URL validation | Fail (DEF-05) |
| FR10 Duplicates | Pass |
| FR11 Empty and error states | Pass |

**Conclusion:** the test work is complete, but the application is not ready for release. DEF-03 is critical because users lose data after choosing not to delete.

**Open risks and gaps**

- An API edit with an empty URL, malformed JSON, cross-origin writes and server errors are not tested.
- The order of bookmarks with identical timestamps, and a request of exactly 32 KiB, are not tested.
- Only Windows 11 with Google Chrome and Node.js v26.15.1 was used.
- No corrected build was supplied, so no fix could be verified. CI was not provided, so it was not run.
