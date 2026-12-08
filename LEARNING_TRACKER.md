# Learning Tracker — Playwright Automation Framework (JavaScript)

Environment: Node v24.18.0, npm 11.16.0, VS Code 1.148.0.

## Phase Status

| # | Phase | Status |
|---|-------|--------|
| 1 | Introduction to Playwright | ✅ Done |
| 2 | JavaScript Prerequisites for Playwright | 🔵 Picked up as-needed (classes, async/await, destructuring — covered in `docs/04`) |
| 3 | Environment Setup and First Playwright Project | ✅ Done |
| 4 | Browser and Page Management | 🔵 Touched via `ai-tools/browser-tools.mjs` (manual `chromium.launch`) — not yet a dedicated phase exercise |
| 5 | Locators and Element Identification | ✅ Practiced (`getByLabel`, `getByRole`) in `LoginPage.js` |
| 6 | Web Element Interactions | ✅ Practiced (`fill`, `click`) |
| 7 | Assertions and Validation | ✅ Practiced (`toHaveURL`, `toHaveTitle`) |
| 8 | Auto-Waiting, Waits and Synchronization | 🔵 Understood conceptually (docs/04 §5) — not yet stress-tested |
| 9 | Handling Advanced UI Components | ⬜ Pending |
| 10 | Network and API Testing | ⬜ Pending |
| 11 | Authentication and Session Management | 🔵 In progress — multi-role login test exists; `storageState` reuse not yet implemented |
| 12 | Screenshots, Videos and Traces | 🔵 Configured in `playwright.config.js` (`screenshot`, `video`, `trace`) — not yet deliberately exercised/reviewed |
| 13 | Framework Architecture | 🔵 In progress — POM + config in place; no fixtures/data layer yet |
| 14 | Page Object Model | ✅ Done (`pages/LoginPage.js`) |
| 15 | Fixtures | ⬜ Pending |
| 16 | Playwright Configuration | ✅ Done (`playwright.config.js` — baseURL, reporter, screenshot/video/trace policy) |
| 17 | Data-Driven Testing | 🔵 Started informally — `roles` array drives `login.spec.js` (employee/manager/admin) |
| 18 | Advanced Framework Capabilities | ⬜ Pending |
| 19 | Reporting and Logging | 🔵 HTML reporter configured; no custom logging yet |
| 20 | Real-World E2E Project | 🔵 In progress — OneHR login flow is the running example |
| 21 | Git and GitHub | ✅ Practiced — commits made per milestone (initial build, login test, multi-role logins, agentic AI) |
| 22 | CI/CD Integration | ⬜ Pending |
| 23 | Interview Prep Notes (ongoing throughout) | 🔵 Started for Phase 1 and Phase 14 topics (see `docs/04`) |

## Agentic Test Automation Track (AgentK exploration)

A second, parallel track: building a **planner → generator → healer** agent pipeline on top of the Playwright framework above, using an LLM (via OpenRouter) to assist test creation and self-repair. This isn't part of the original 23-phase syllabus — tracked separately since it's a different skill (prompting/agent design vs. Playwright API knowledge).

| Component | Status | Where |
|---|---|---|
| OpenRouter SDK connectivity | ✅ Done | `scripts/openrouter-test.mjs` — verifies `.env` API key/model and a basic chat call |
| Browser tool primitives | ✅ Done | `ai-tools/browser-tools.mjs` — `openBrowser(url)`, `getPageContent()`, `closeBrowser()` (3 of the "8 tools" mentioned; confirm the rest are still to be added) |
| Planner agent | ✅ Done | `agents/planner/planner.mjs` + `agents/planner/planner-prompt.mjs` — takes a plain-English requirement, returns a structured Markdown test plan (positive/negative/boundary scenarios, priorities) via the LLM |
| Planner test harness | ✅ Done | `scripts/run-planner.mjs` — runs the planner against a sample login requirement and prints the result |
| Browser tool smoke test | ✅ Done | `scripts/test-browser.mjs` — opens the real OneHR app and reads page content |
| Generator agent | ⬜ Not started | Will consume the planner's Markdown plan and emit runnable Playwright spec files (likely reusing `ai-tools/browser-tools.mjs` + POM conventions already established manually) |
| Healer agent | ⬜ Not started | Will take a failing spec + error/trace info and propose a fix (selector drift, timing, assertion mismatch) |
| Orchestration (planner → generator → healer loop) | ⬜ Not started | No driver script yet tying the three agents together end-to-end |

**Note:** `ai-tools/` and `scripts/test-browser.mjs` are currently untracked in git (not yet committed) — only `agents/`, `scripts/openrouter-test.mjs`, and `scripts/run-planner.mjs` were committed in `7766475 Agentic ai implementation`.

## Concepts Learned
- Playwright architecture: CDP/WebSocket-based automation vs. Selenium's WebDriver protocol; `BrowserContext` isolation (docs/01).
- Page Object Model: locators + methods bundled in a class, single point of change (docs/04 §2).
- Locator priority: `getByRole` > `getByLabel` > `getByTestId` > CSS/XPath, and why (docs/04 §5).
- Auto-waiting and web-first assertions (`toHaveURL` polling vs. one-shot checks) (docs/04 §3).
- CommonJS module system (`require`/`module.exports`) vs. ESM (`import`/`export`) — the Playwright test side uses CommonJS, the new `agents/`/`ai-tools/`/`scripts/` AI layer uses ESM (`.mjs`) with `dotenv` for env loading.
- Data-driven test structure: looping a `test()` block over a `roles` array to generate one test per role instead of duplicating code.
- Credential/config hygiene: everything role- or environment-specific (`BASE_URL`, role credentials, `OPENROUTER_API_KEY`) lives in `.env`, never hardcoded.
- Prompt engineering for a planner agent: constraining an LLM to a fixed output structure (scenario/objective/preconditions/steps/expected/priority) and telling it explicitly not to invent functionality.

## Scripts Implemented
- `pages/LoginPage.js` — Page Object for the OneHR login screen.
- `tests/ui/login.spec.js` — data-driven login test, one case per role (employee/manager/admin).
- `tests/ui/demo.spec.js` — original Playwright-site smoke test from initial setup.
- `playwright.config.js` — baseURL, HTML reporter, screenshot/video/trace policy.
- `ai-tools/browser-tools.mjs` — minimal browser control primitives (open/read/close) for agent use.
- `agents/planner/planner.mjs` + `planner-prompt.mjs` — LLM-backed planner agent.
- `scripts/openrouter-test.mjs`, `scripts/run-planner.mjs`, `scripts/test-browser.mjs` — manual smoke-test entry points for the above.

## Exercises Completed
- Wrote `LoginPage.js` and `login.spec.js` from scratch using `docs/04` as a guide, then extended the single-user test into a data-driven, 3-role test.
- Verified OpenRouter connectivity end-to-end from a script.
- Ran the planner agent against a sample login requirement and reviewed the generated test plan.

## Concepts Requiring Revision
- `storageState` reuse for login (Phase 11) — not yet implemented; currently every test logs in through the UI.
- Fixtures (Phase 15) — not yet introduced; role-based setup is still done manually inside the spec via a loop.
- Trace Viewer workflow (Phase 12) — configured but not yet deliberately practiced on a real failure.

## Pending / Next Up
1. Practice the **planner → generator → healer** loop (see guidance given in-session) — generator and healer agents don't exist yet.
2. Decide and document the full "8 tools" set for `ai-tools/browser-tools.mjs` (only `openBrowser`, `getPageContent`, `closeBrowser` exist today — confirm what the other 5 are meant to be, e.g. click, fill, assert, navigate, screenshot).
3. Commit `ai-tools/` and `scripts/test-browser.mjs` (currently untracked) once the generator work starts touching them.
4. Continue syllabus phases not yet started: Fixtures (15), Network/API testing (10), Advanced UI components (9), CI/CD (22).

## Interview Readiness
- Phase 1 topics: architecture, Playwright vs Selenium, Playwright vs Cypress.
- Phase 14 topics: Page Object Model, locator strategy trade-offs, test isolation (see `docs/04` interview questions).
- Emerging topic (not yet drilled): how to prompt-engineer an LLM for structured, deterministic-ish QA output, and the risks of letting an LLM invent test scenarios not grounded in requirements.
