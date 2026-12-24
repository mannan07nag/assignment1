# Reflection: Personal Bookmark Manager

## AI Usage Summary

I used Claude throughout the assignment.

**Where it helped**

- Turning the requirements and API contract into a plan and 26 test cases.
- Drafting the Playwright tests and explaining the code.
- Suggesting checks that separated one possible cause from another, for example for DEF-02.
- Drafting these documents from the recorded results.

**Where it did not**

- It made mistakes that only showed up when the tests were run, such as the locator that matched two buttons.
- Its first advice about the Node.js version was wrong.
- It could not run the supplied application. I ran the application and all the tests on it, and did the manual checks.

## Approximate SDLC Time

These are estimates.

| Phase | Time |
|---|---|
| Setup, including the Node.js and browser problems | 1 hour |
| Planning and requirements | 0.5 hours |
| Test design | 0.5 hours |
| Automation, including corrections | 2.5 hours |
| Execution, defects and retests | 2 hours |
| Review, documents and demo | 1.5 hours before the demo |

## Human Judgment

1. **Finding another way to continue instead of waiting for administrator approval.** Installing the recommended Node.js version needed approval. I asked for an alternative, and using the installed Chrome let the work continue the same evening.
2. **Checking the GitLab README before submitting.** The guides disagreed about the folders. The README settled where each file belongs, and showed that only the six documents are read, so the key evidence was added to them.
3. **Keeping DEF-03 as Critical.** Users lose data after choosing not to delete, which is the opposite of what they asked for.

## What You Would Do Differently

- Install the recommended Node.js version before starting.
- Put shared helper code in one file from the beginning.
- Read the test code as it is written, instead of learning to explain it at the end.

## Self-Assessment

- **Strengths:** Careful manual testing and keeping evidence for each finding.
- **Gaps:** Explaining Playwright code.
- **Confidence in explaining the tests (1 to 5):** 2, before going through the code for the demo

## Demo Video

[Watch the demo (5 minutes 33 seconds)](https://nagarro-my.sharepoint.com/:v:/p/mannan_choudhary/IQD7vWN7mXfWQr6PDI088e6YART4Rys9gua1Az_kFU9an4E?e=sAdZzm)

## Submission Links

| Item | Location |
|---|---|
| Test project | [src](../src) |
| Structured report | [results.json](../src/reports/results.json) |
| HTML report | [index.html](../src/playwright-report/index.html) |
| Run manifest | [run-manifest.md](../src/reports/run-manifest.md) |
| Screenshots and notes | [evidence](../src/evidence/) |

## Declaration

- This submission reflects work I actually carried out. An AI assistant drafted the test code and documents, I ran the tests on the supplied application, and I confirmed the statements about my own work.
- All reported results come from real runs against the supplied application in challenge mode.
- Title retrieval is simulated by the application. No external website was contacted.
- Known limitations are listed in [04-execution.md](04-execution.md) and [05-review.md](05-review.md).
