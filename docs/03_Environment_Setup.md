# 03 — Environment Setup & Framework Structure (Manual Walkthrough)

This is a step-by-step reference for setting up the project **yourself**, command by command, in PowerShell. The project folder is currently a clean slate — only `README.md`, `LEARNING_TRACKER.md`, and `docs/` exist (an earlier `package.json`, `package-lock.json`, and `node_modules/` from testing this guide were deleted at your request). Every step below is still pending — run all of them yourself in order.

---

## 1. Node.js project init

```powershell
npm init -y
```
**What it does:** creates `package.json`, the manifest describing your project (name, version, scripts, dependencies). `-y` accepts all defaults instead of prompting.

**Heads-up:** npm auto-fills the `"description"` field from the first line of `README.md`, which currently reads `"> Status: **Phase 1...**"`. After running the command, open `package.json` and replace that line with something cleaner, e.g.:
```json
"description": "Playwright automation framework (JavaScript) — learning project",
```

---

## 2. Install Playwright Test

```powershell
npm install -D @playwright/test
```
**What it does:** installs `@playwright/test` as a **dev dependency** (`-D`) — meaning it's only needed for development/testing, not shipped to production. This creates/updates:
- `node_modules/` — the actual installed package code (never edit, never commit — it's in `.gitignore`).
- `package-lock.json` — the *exact* resolved version tree, so installs are reproducible across machines. Commit this file.

**Run this yourself** — not yet installed.

---

## 3. Install browser binaries

```powershell
npx playwright install
```
**What it does:** downloads the actual Chromium, Firefox, and WebKit browser builds that Playwright drives (these are *not* your regular installed Chrome/Edge/Firefox — Playwright uses its own pinned builds for consistency across machines/CI). They land in `%USERPROFILE%\AppData\Local\ms-playwright\`.

`npx` runs a locally-installed package's CLI (here, the `playwright` CLI that ships inside `@playwright/test`) without needing a global install.

**Run this yourself now** — it wasn't completed. Expect it to download a few hundred MB; it only needs to happen once per machine (or whenever Playwright itself is upgraded).

*Optional flag:* `npx playwright install chromium` installs only one engine, faster, if you want to start minimal and add Firefox/WebKit later.

---

## 4. Create the folder structure

Run from the project root (`OneHR-Playwright`):

```powershell
New-Item -ItemType Directory -Force tests\ui, tests\api, tests\integration, tests\regression
New-Item -ItemType Directory -Force pages
New-Item -ItemType Directory -Force fixtures
New-Item -ItemType Directory -Force utils
New-Item -ItemType Directory -Force test-data
New-Item -ItemType Directory -Force config
New-Item -ItemType Directory -Force auth
New-Item -ItemType Directory -Force .github\workflows
```

Git does not track empty folders. Until a folder has at least one file in it, it won't show up in `git status` or survive a clone. For folders that will stay empty for a while (e.g. `auth/`), drop a placeholder so it's tracked:

```powershell
New-Item -ItemType File -Force auth\.gitkeep
```

### Resulting structure
```
OneHR-Playwright/
│
├── tests/
│   ├── ui/              ← your UI flow specs (*.spec.js)
│   ├── api/              ← pure API specs
│   ├── integration/      ← API setup + UI verification specs
│   └── regression/       ← broader tagged regression specs
│
├── pages/                 ← Page Object classes (BasePage, LoginPage, ...)
├── fixtures/               ← custom Playwright Test fixtures
├── utils/                   ← generic helpers (logger, dateUtils, apiHelper...)
├── test-data/                ← static JSON test data
├── config/                    ← environment config (dev/qa/staging URLs)
├── auth/                        ← saved login storageState JSON (gitignored)
│
├── playwright-report/   ← auto-generated HTML report (gitignored, created on first run)
├── test-results/        ← auto-generated traces/screenshots/videos (gitignored, created on first run)
│
├── .github/workflows/    ← CI/CD pipeline YAML (added later, Phase 22)
│
├── docs/                 ← this documentation set
├── playwright.config.js  ← create next (step 5)
├── package.json
├── package-lock.json
├── .gitignore            ← create next (step 6)
├── README.md
└── LEARNING_TRACKER.md
```

Don't put any files in `pages/`, `fixtures/`, `utils/`, `test-data/`, `config/` yet — those get written as we reach Phase 5 (Locators), Phase 14 (POM), Phase 15 (Fixtures), and Phase 17 (Data-driven testing). Right now they're just the scaffolding.

---

## 5. Create `playwright.config.js`

This file is the one piece of "infrastructure code" you need before anything can run at all — it's config, not test logic, so here's the minimal starter to type in yourself at the project root:

```js
// playwright.config.js
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',          // where Playwright looks for spec files
  timeout: 30 * 1000,          // max time (ms) a single test can run
  expect: {
    timeout: 5 * 1000,         // max time an expect() assertion will retry before failing
  },
  fullyParallel: true,         // run tests in the same file in parallel too
  retries: 0,                  // retry failed tests N times (useful in CI, not locally)
  reporter: 'html',            // generates the playwright-report/ HTML report

  use: {
    headless: true,            // true = no visible browser window (set false while debugging)
    actionTimeout: 10 * 1000,  // max time a single action (click, fill...) waits
    trace: 'on-first-retry',   // capture a trace only when a test is retried after failing
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
```

Every field above is explained in depth later in **Phase 16**; for now, know just enough to run a test: `testDir` tells the runner where to look, `projects` is what lets the same suite run across all three browser engines, and `use` holds the shared defaults every test inherits.

---

## 6. Create `.gitignore`

```
node_modules/
test-results/
playwright-report/
auth/*.json
.env
```

**Why each line:** `node_modules/` is huge and fully reproducible from `package-lock.json`, never commit it. `test-results/` and `playwright-report/` are regenerated every run. `auth/*.json` holds live session cookies/tokens — a security risk if committed (the `.gitkeep` placeholder itself is fine to commit). `.env` holds secrets/environment variables once you add them.

---

## 7. Verify the setup works

Once steps 3–6 are done, a quick sanity check (you write the actual `.spec.js` file yourself — this is genuinely your first scripting exercise, not scaffolding):

Create `tests/ui/sanity.spec.js` with a test that:
1. Imports `test` and `expect` from `@playwright/test`.
2. Navigates to a real site (e.g. `https://playwright.dev`).
3. Asserts the page title contains "Playwright" (`expect(page).toHaveTitle(/Playwright/)`).

Run it with:
```powershell
npx playwright test
```
and view the HTML report with:
```powershell
npx playwright show-report
```

If that passes, your environment and structure are confirmed working, and you're ready to start adding real `pages/`, locators, and scenarios on top of this skeleton.

---

## Commands Reference (recap)
| Command | Purpose |
|---|---|
| `npm init -y` | create `package.json` |
| `npm install -D @playwright/test` | install the test runner |
| `npx playwright install` | download browser binaries |
| `npx playwright test` | run all tests in `tests/` |
| `npx playwright test tests/ui` | run only one folder |
| `npx playwright show-report` | open the last HTML report |
| `npx playwright codegen <url>` | record actions into generated locator code (great for learning locator syntax — covered in Phase 5) |
