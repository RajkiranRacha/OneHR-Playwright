# 01 — Playwright Fundamentals

## 1. What is Playwright?
Playwright is an open-source browser automation library, originally created by Microsoft (built by much of the same team that previously built Puppeteer at Google). It lets you drive real browsers — Chromium, Firefox, and WebKit — programmatically, to automate UI testing, scraping, and other browser tasks. It ships with its own first-class test runner, **Playwright Test**, which is what most real projects actually use (rather than the raw library + a separate runner like Mocha/Jest).

## 2. Why is Playwright used?
- Single API automates **three browser engines** (Chromium, Firefox, WebKit) — covering effectively all real-world browsers (Edge/Chrome via Chromium, Safari via WebKit).
- Built for modern web apps: SPAs, heavy JS, shadow DOM, iframes.
- Has **auto-waiting** built into every action/assertion — no manual `Thread.sleep()` or explicit wait boilerplate like Selenium needs.
- Runs tests in true **parallel** across isolated browser contexts without needing multiple VMs/containers.
- Has first-class **API testing**, **network interception/mocking**, **tracing**, **video/screenshot capture**, and **codegen** (record-and-playback) out of the box — no extra libraries required.

## 3. What problems does it solve? (vs. older tools like Selenium)
| Problem in Selenium-era automation | How Playwright solves it |
|---|---|
| Flaky tests due to timing issues | Auto-waiting + web-first assertions that retry until timeout |
| Needing separate driver binaries (chromedriver, geckodriver) per browser/version | Playwright manages browser binaries itself (`npx playwright install`) |
| Slow, heavyweight parallelization (separate VMs/grid nodes) | Lightweight `BrowserContext` = isolated "incognito" sessions in one browser process |
| No native network mocking | Built-in `page.route()` for intercepting/mocking requests |
| Hard to debug failures after the fact | Built-in Trace Viewer — a full timeline + DOM snapshots + network + console for every test run |
| Multi-tab / multi-origin handling is clunky | First-class support for multiple pages/contexts and cross-origin iframes |

## 4. Playwright Architecture
Playwright does **not** automate the browser the way Selenium does (via the W3C WebDriver protocol, which talks to a browser-specific driver process over HTTP). Instead:

- Playwright launches a browser and talks to it directly via each browser's own **native remote-debugging protocol** (e.g., Chrome DevTools Protocol for Chromium) through a single persistent **WebSocket** connection.
- This is why Playwright has far fewer "stale element" and timing-sync issues than Selenium — it gets real-time events from the browser instead of polling.

```
Your Test Code (JS)
      │
      ▼
Playwright Library  ──────────────▶  Browser Server (Chromium/Firefox/WebKit)
  (Node.js process)     WebSocket        (separate process Playwright launches)
      │
      ▼
 BrowserContext (isolated session: cookies, storage, cache)
      │
      ▼
   Page (a tab) ──▶ Frames ──▶ Locators (elements)
```

### Core architecture concepts
| Concept | What it is |
|---|---|
| **Playwright** | The root object / entry point of the library (`const { chromium } = require('playwright')`) — used to launch browsers. |
| **Playwright Test** | The test runner built on top of the Playwright library (`@playwright/test`) — provides `test()`, `expect()`, fixtures, config, parallelization, reporting. This is what we'll use for the framework. |
| **Browser** | A running instance of Chromium, Firefox, or WebKit. One Browser can host many contexts. Expensive to start — usually one per worker. |
| **BrowserContext** | An isolated "incognito-like" session inside a Browser — its own cookies, local storage, cache, permissions. Cheap to create. Tests should each get a fresh context for isolation. |
| **Page** | A single tab/window inside a BrowserContext. Most of your automation code (clicking, typing, navigating) acts on a Page. |
| **Locator** | A lazy, auto-retrying reference to one or more elements on a Page, identified by a selector strategy (role, text, test-id, CSS, etc.). Doesn't query the DOM until an action/assertion is performed. |
| **Test Runner** | The part of `@playwright/test` that discovers test files, runs them (in parallel workers), applies retries/timeouts, and produces reports. |
| **Assertion Library** | `expect()` from `@playwright/test` — "web-first" assertions that auto-retry against the live DOM until they pass or time out, instead of checking a value once. |

## 5. Playwright vs Selenium
| Aspect | Selenium | Playwright |
|---|---|---|
| Protocol | W3C WebDriver (HTTP, driver-per-browser) | Native browser protocols (CDP etc.) over WebSocket |
| Driver binaries | Must manage chromedriver/geckodriver versions yourself | Playwright installs & manages browser binaries |
| Waiting | Implicit/explicit waits you write yourself | Auto-waiting + auto-retrying assertions built in |
| Parallelism | Needs Selenium Grid / multiple nodes for real isolation | Built-in parallel workers + cheap BrowserContexts |
| API testing | Not built in (need RestAssured, etc.) | Built in (`request` fixture / `APIRequestContext`) |
| Debugging | Screenshots only, manually wired | Trace Viewer, video, screenshots, console/network logs — built in |
| Language support | Java, Python, C#, JS, Ruby, etc. (very broad) | JS/TS, Python, Java, .NET (narrower but growing) |
| Maturity/ecosystem | Much older, huge ecosystem, every company knows it | Newer, but fast-growing industry adoption, esp. in startups/modern stacks |
| Mobile web | Appium needed | Device emulation only (not real native mobile apps) |

**Interview framing:** Selenium automates through a driver-mediated protocol designed as a cross-vendor standard (hence broad language/browser support but more moving parts and timing issues). Playwright trades some of that vendor-neutrality for a tighter, direct connection to each engine, which is what buys auto-waiting, speed, and built-in tooling — at the cost of a smaller (but sufficient) set of supported browsers.

## 6. Playwright vs Cypress
| Aspect | Cypress | Playwright |
|---|---|---|
| Architecture | Runs inside the browser (in-browser JS) | Runs outside, drives the browser via protocol |
| Multi-tab/multi-origin | Historically limited/awkward | Native support |
| Browsers | Chromium-family + Firefox (no real WebKit/Safari until recently, still limited) | Chromium, Firefox, WebKit (real Safari engine) |
| Languages | JavaScript/TypeScript only | JS/TS, Python, Java, .NET |
| Parallel execution | Needs Cypress Cloud (paid) for true parallel orchestration | Built-in, free, via workers |
| API testing | Possible but secondary | First-class |

## 7. Supported Browsers
- **Chromium** — powers Google Chrome and Microsoft Edge.
- **Firefox** — Mozilla's engine (Gecko).
- **WebKit** — Apple Safari's engine (the *only* practical way to test real Safari behavior on Windows/Linux CI, since Safari itself doesn't run there).

## 8. Headless vs Headed Execution
- **Headless**: browser runs with no visible UI — faster, lower resource usage, what CI typically uses.
- **Headed**: a real visible browser window opens — useful while developing/debugging a test so you can *see* what's happening.
- Controlled via config/launch option: `headless: true/false` (we'll use this in Phase 3 & 16).

## 9. Playwright Test Runner
`@playwright/test` is the recommended way to write and run Playwright tests. It gives you:
- `test()` / `test.describe()` for structuring tests
- Fixtures (`page`, `browser`, `context`, `request`, etc.) auto-injected per test
- Parallel execution across multiple worker processes
- Built-in retries, timeouts, and reporters (HTML, list, JSON, JUnit)
- `playwright.config.js` for all project-wide settings

## 10. Browser Automation vs API Automation
- **Browser (UI) automation**: drives real rendered pages — clicks, typing, navigation, visual state. Slower, more brittle, but validates the actual user experience end-to-end.
- **API automation**: sends HTTP requests directly to backend endpoints, validates responses/status codes/payloads. Much faster and more stable; doesn't validate UI/rendering.
- Playwright supports **both** in the same framework (`APIRequestContext` for API calls — Phase 10), which lets you combine them: e.g., create test data via API, then verify it shows up correctly in the UI.

## 11. Playwright's Role in Modern QA Automation
It's increasingly the default choice for new automation frameworks because it collapses what used to require 3-4 separate tools (Selenium + explicit wait utilities + a mocking library + a tracing/video tool) into one dependency, with strong first-class TypeScript/JavaScript support that matches how modern web apps are actually built.

## 12. Advantages and Limitations
**Advantages**
- Auto-waiting eliminates most flakiness class of bugs
- True cross-browser coverage including WebKit/Safari
- Fast, cheap parallelism via BrowserContext
- Built-in tracing/debugging tools (huge time-saver)
- Built-in API testing and network mocking
- Actively developed by Microsoft, fast release cadence

**Limitations**
- No support for *real* mobile native apps (only mobile *emulation* of mobile web/viewport) — Appium still needed for native apps
- Smaller community/ecosystem than Selenium (fewer StackOverflow answers for edge cases, fewer legacy integrations)
- Newer — some enterprises still standardized on Selenium for legacy reasons
- Learning resources in Java are sparser than JS/Python

---

## Selenium Comparison Summary (for interview framing)
If asked "Why would you pick Playwright over Selenium in a new project?" — answer in terms of: **auto-waiting reduces flaky tests**, **built-in parallelism without Grid infrastructure**, **built-in tracing cuts debugging time**, and **one framework covers both UI and API testing**. Acknowledge Selenium's strength: broader language support and longer enterprise track record, which still matters in some orgs.

---

## Interview Questions — Phase 1

**Beginner**
1. What is Playwright and who maintains it?
2. Name the three browser engines Playwright supports and the real browsers they represent.
3. What is the difference between headless and headed execution?

**Intermediate**
4. How does Playwright's architecture differ fundamentally from Selenium's (protocol-level)?
5. What is a `BrowserContext` and why is it cheaper to create than a new `Browser`?
6. Why does Playwright need fewer explicit waits than Selenium?

**Advanced / Scenario-based**
7. A tech lead says "we already have a mature Selenium Java framework — why migrate to Playwright?" How do you make the case, and what would you flag as a risk?
8. You need to test real Safari-only CSS bugs on a Linux CI runner — which Playwright browser engine do you use, and why does that work without a Mac?
9. Explain the difference between Playwright (the library) and Playwright Test (the test runner) — when would you use the raw library without the test runner?

*(Answers will be built up together as we go — try answering these yourself first; we'll review.)*

---

## Practice Assignment — Phase 1
No coding yet (that starts Phase 3). Instead, **in your own words**, write 3–4 sentences each answering:
1. Why might a company choose Playwright over Selenium for a *brand-new* project in 2026?
2. In your own words, explain the relationship between Browser → BrowserContext → Page → Locator, as if explaining it to another Selenium engineer.

Bring your answers back and we'll review before moving to Phase 2 (JavaScript prerequisites) or Phase 3 (environment setup), whichever you'd rather do next.
