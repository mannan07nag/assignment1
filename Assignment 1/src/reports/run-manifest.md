# Run manifest

## Final run

| Field | Value |
|---|---|
| Run ID | final-run |
| Started | 2026-12-23 23:08:42 IST (UTC+05:30) |
| Operating system | Microsoft Windows 11 Enterprise 10.0.26300 |
| Node.js | v26.15.1 |
| Playwright | 1.56.1 |
| Browser | Google Chrome 159.0.8154.108 |
| Application | Bookmark Manager 1.0.0, 20-record dataset |
| Mode | challenge |
| Base URL | http://127.0.0.1:3001 |
| Reset procedure | Stopped the app, `npm.cmd run reset`, `npm.cmd start` |
| Command | `npm.cmd test` (no filters; UI and API tests in one run) |
| Exit code | 1 (some tests failed) |
| Result | 32 tests: 21 passed, 11 failed, 0 skipped, 0 retries |
| Test code revision | Submitted snapshot: the test files in this `src` folder, unchanged since the run |

| Report | Path |
|---|---|
| Structured report | [results.json](results.json) |
| HTML report | [playwright-report/index.html](../playwright-report/index.html) |
| Console log | [console.log](console.log) |
| Exit code | [exit-code.txt](exit-code.txt) |
| Environment | [environment.txt](environment.txt) |
| Failure screenshots | `../test-results/` |

`restart.spec.js` starts its own copy of the application on port 3002 with a temporary database. TC-14 stops and restarts that process without a reset between saving and checking.

## Earlier runs

These runs used earlier versions of the test files. Only the console output was kept.

| Run | Time (2026-12-23) | Result | Console output |
|---|---|---|---|
| API tests | about 22:06 IST | 4 passed, 4 failed | [api-rules-run1.txt](../evidence/api-rules-run1.txt) |
| Full run 1 | 22:19 IST | 5 passed, 8 failed | [all-tests-run1.txt](../evidence/all-tests-run1.txt) |
| Full run 2 | 23:03 IST | 20 passed, 10 failed | [all-tests-run2.txt](../evidence/all-tests-run2.txt) |
