# Reflection: Personal Bookmark Manager

> DRAFT. Complete every **[YOU]** item and remove this note before submission.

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

| Phase | Time |
|---|---|
| Setup, including the Node.js and browser problems | [YOU] |
| Planning and requirements | [YOU] |
| Test design | [YOU] |
| Automation, including corrections | [YOU] |
| Execution, defects and retests | [YOU] |
| Review, documents and demo | [YOU] |

## Human Judgment

1. **Using the installed Chrome instead of waiting for administrator approval.** [YOU: why this mattered, or replace it with another decision]
2. **Checking an edited title again after refreshing the page.** This showed that the page reports a change that was never saved. [YOU: why this mattered, or replace it]
3. [YOU: a third decision and why it mattered, for example how you chose a defect's severity]

## What You Would Do Differently

- Install the recommended Node.js version before starting.
- Put shared helper code in one file from the beginning.
- [YOU: your own point about prompts, tests or workflow]

## Self-Assessment

- **Strengths:** [YOU]
- **Gaps:** [YOU]
- **Confidence in explaining the tests (1 to 5):** [YOU]

## Demo Video

[YOU: link to the 5-8 minute video]

## Submission Links

| Item | Location |
|---|---|
| Test project | [src](../src) |
| Structured report | [results.json](../src/reports/results.json) |
| HTML report | [index.html](../src/playwright-report/index.html) |
| Run manifest | [run-manifest.md](../src/reports/run-manifest.md) |
| Screenshots and notes | [evidence](../src/evidence/) |

## Declaration

[YOU: keep this section only if every statement is true]

- This submission reflects work I actually carried out. An AI assistant drafted the test code and documents, and I ran the tests and reviewed the results.
- All reported results come from real runs against the supplied application in challenge mode.
- Title retrieval is simulated by the application. No external website was contacted.
- Known limitations are listed in [04-execution.md](04-execution.md) and [05-review.md](05-review.md).
