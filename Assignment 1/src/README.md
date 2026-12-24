# Bookmark Manager tests

UI and API tests for the supplied Bookmark Manager application, written with Playwright and JavaScript.

## Requirements

- The Bookmark Manager application, installed as described in its SETUP-WINDOWS-MAC.md
- Node.js 22.13 or later (these results used v26.15.1)
- Google Chrome

## Run the tests

Start the application with clean data, from the application folder:

```powershell
npm.cmd run reset
$env:PORT = "3001"
npm.cmd start
```

In a second PowerShell window, from this folder:

```powershell
npm.cmd ci
$env:BASE_URL = "http://127.0.0.1:3001"
$env:APP_DIR = "C:\path\to\the\application"
npm.cmd test
npx.cmd playwright show-report
```

On macOS, use `npm` and `npx`, and `export PORT=3001` or `export BASE_URL=http://127.0.0.1:3001`.

`APP_DIR` is the folder where the Bookmark Manager application is installed. The restart tests need it.

Each test removes the data it adds. Stop the application with Ctrl+C.

## Expected result

11 tests fail because of six defects in the supplied application. See [04-execution.md](../docs/04-execution.md).

## Contents

| Path | Contents |
|---|---|
| `*.spec.js` | Tests |
| `../docs/` | Planning, design, automation, execution, review and reflection |
| `reports/` | Structured report, console log and [run manifest](reports/run-manifest.md) |
| `playwright-report/` | HTML report |
| `test-results/` | Failure screenshots |
| `evidence/` | Manual screenshots, defect notes and earlier runs |
