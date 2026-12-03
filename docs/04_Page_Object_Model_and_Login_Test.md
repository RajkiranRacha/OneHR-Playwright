# 04 — Page Objects, Configuration, and JS Concepts for Your First Script

This document bridges `01_Playwright_Fundamentals.md` (the "what/why" of Playwright) and `03_Environment_Setup.md` (the scaffolding) with the first piece of **real scripting**: a Page Object (`pages/LoginPage.js`) and a test that uses it (`tests/ui/login.spec.js`). Loosely, this pulls together ideas from Phases 2, 5–8, 11, 13, 14, 16 and 20 of the tracker — you're getting them together, in context, because that's how they're actually used in a real framework.

As with `03`, this is a reference to read and understand — **you write `LoginPage.js` and `login.spec.js` yourself**, using this as your guide.

---

## 1. Configuration to put in place before scripting

Nothing in `pages/` or `tests/` will work without a target URL. Right now your `.env` only has credentials — there's no app URL anywhere in the repo.

| File | Change | Why |
|---|---|---|
| `.env` | Add `BASE_URL=` (your app's login URL's origin, e.g. `https://yourapp.com`) | Nothing currently tells Playwright what app to open |
| `playwright.config.js` | Add `baseURL: process.env.BASE_URL` inside `use: {}` | Lets every test call `page.goto('/login')` (relative path) instead of repeating the full URL in every spec |
| `package.json` | Add `"test": "playwright test"` under `"scripts"` | Lets you run `npm test` instead of typing `npx playwright test` every time (optional, but conventional) |

```js
// playwright.config.js — add baseURL inside use: {}
use: {
    baseURL: process.env.BASE_URL,
    browserName: 'chromium',
    headless: true,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'on-first-retry',
},
```

**Why `require('dotenv').config()` is already at the top of `playwright.config.js`:** Node doesn't read `.env` files natively. The `dotenv` package reads it and copies each `KEY=value` line into `process.env` *before* the rest of the config file runs — which is why that line must stay the very first line in the file. Without it, `process.env.BASE_URL` would be `undefined`.

---

## 2. Concept: the Page Object Model (POM)

A **Page Object** is a class that represents one screen/page of your app. It bundles two things:

- **Locators** — *where* to find elements on that page (stored as properties)
- **Methods** — *what a user can do* on that page (stored as functions)

Your test files then read like user actions (`loginPage.login(email, password)`) instead of a wall of raw `page.locator(...)` calls. If the login form's markup changes, you fix it in **one file** (`LoginPage.js`), not in every spec that logs in.

```
tests/ui/login.spec.js  ──uses──▶  pages/LoginPage.js  ──acts on──▶  Page (from Playwright)
     (what to verify)                 (how to interact)                  (the real browser tab)
```

**Why this matters at scale:** a real framework might have 50 test files all logging in. Without POM, a single HTML change (e.g. the login button's label changes from "Log in" to "Sign in") means editing 50 files. With POM, you edit one line in `LoginPage.js`.

### Anatomy of a Page Object class

```js
class LoginPage {
    constructor(page) {
        this.page = page;                                              // store the Playwright page
        this.emailInput = page.getByLabel('Email');                    // locator
        this.passwordInput = page.getByLabel('Password');              // locator
        this.loginButton = page.getByRole('button', { name: 'Log in' }); // locator
    }

    async goto() {
        await this.page.goto('/login');
    }

    async login(email, password) {
        await this.emailInput.fill(email);
        await this.passwordInput.fill(password);
        await this.loginButton.click();
    }
}

module.exports = { LoginPage };
```

Locators are defined **once**, in the constructor, and reused by every method — that's the core discipline of POM.

---

## 3. Concept: anatomy of a Playwright test

```js
const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/LoginPage');

test('user can log in with valid credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(process.env.TEST_EMAIL, process.env.TEST_PASSWORD);
    await expect(page).toHaveURL(/dashboard/);
});
```

- `test(title, async ({ page }) => {...})` — `page` is a **fixture**: Playwright Test creates a fresh `BrowserContext` + `Page` for this test automatically and hands it to you as an argument. You never call `browser.newPage()` yourself in `@playwright/test` style tests.
- **Test isolation**: each `test()` block gets its *own* fresh context — cookies, storage, and login state from one test never leak into another. This is why you don't need to manually "log out" between tests.
- `expect(page).toHaveURL(...)` is a **web-first assertion** — it doesn't check the URL once and fail; it *polls/retries* until the condition is true or the timeout (`expect.timeout` in config) expires. This is what makes Playwright tests resilient to the small delay between clicking "Log in" and the redirect completing.

---

## 4. JavaScript concepts you're actually using here

| Concept | Where it shows up | What it means |
|---|---|---|
| CommonJS modules (`require` / `module.exports`) | Every file | Node's module system. `module.exports = { LoginPage }` exposes the class; `require('../../pages/LoginPage')` imports it. (This project uses CommonJS, not ES Modules `import`/`export` — that's what `"type": "commonjs"` in `package.json` means.) |
| `class` / `constructor` | `LoginPage` | A blueprint for an object. `constructor` runs once when you write `new LoginPage(page)` — it's where you set up the locators. |
| `this` | Inside `LoginPage`'s methods | Refers to *the specific instance* of the class — `this.emailInput` is "this particular LoginPage's email locator." |
| `async` / `await` | Every method that interacts with the page | Playwright's actions (`.fill()`, `.click()`, `.goto()`) return **Promises** (they take time — the browser has to actually do something). `await` pauses the function until that Promise resolves, so each line finishes before the next starts. `async` marks a function as "this function contains awaits." |
| Destructuring | `const { test, expect } = require(...)`, `async ({ page }) => {...}` | Pulls named properties straight out of an object instead of writing `const test = result.test`. |
| `process.env` | `process.env.BASE_URL`, `process.env.TEST_EMAIL` | Node's global object holding environment variables — populated from `.env` by `dotenv`, or set directly by your OS/CI. |
| Regular expressions | `/dashboard/` in `toHaveURL(/dashboard/)` | Matches "URL contains the text 'dashboard' anywhere," more flexible than an exact string match. |

---

## 5. Important concepts to know before writing scripts

**Locator strategy — pick in this priority order (Playwright's own recommendation):**

| Priority | Strategy | Example | Why |
|---|---|---|---|
| 1 | `getByRole` | `getByRole('button', { name: 'Log in' })` | Matches how assistive tech/real users identify elements; most resilient to markup changes |
| 2 | `getByLabel` | `getByLabel('Email')` | Great for form fields tied to a `<label>` |
| 3 | `getByTestId` | `getByTestId('login-submit')` | Explicit, stable, but requires devs to add `data-testid` attributes |
| Last resort | CSS / XPath | `page.locator('#email')` | Breaks easily when class names, IDs, or DOM structure change — avoid unless nothing else identifies the element |

**Auto-waiting, concretely:** when you call `.fill()` or `.click()`, Playwright doesn't just fire the action — it first waits for the element to be *actionable*: attached to the DOM, visible, enabled, and stable (not mid-animation). This is why you don't write `page.waitForTimeout(2000)` before every action — Playwright already waits for the right condition.

**Why credentials live in `.env`, never in the spec file:** `.env` is in `.gitignore`, so secrets never get committed. The test reads `process.env.TEST_EMAIL` — the *value* lives only on your machine (or in CI's secret store), never in source control.

**A preview of what's coming (don't implement yet):** the empty `auth/` folder is for **Phase 11 (Authentication & Session Management)** — saving a logged-in `storageState` to a JSON file so other tests can start already logged in, skipping the login UI every time. Your login test here is what *produces* that state later; for now, just get a basic login test passing.

---

## 6. Commands you'll use

| Command | Purpose |
|---|---|
| `npx playwright test tests/ui/login.spec.js` | Run just this one spec |
| `npx playwright test tests/ui/login.spec.js --headed` | Run with a visible browser — useful while debugging a new test |
| `npx playwright codegen <login-url>` | Opens a browser, records your clicks/typing, and prints generated locator code — the fastest way to find real selectors for your app |
| `npx playwright show-report` | View the last HTML report |

---

## 7. Addendum — Two Things That Confused Us While Building This

These came up debugging the real test, worth keeping as reference.

### 7.1 How does `.fill(email)` end up typing the real `.env` credentials?

This is just how JavaScript **function parameters** work — the names `email`/`password` inside `login()` are local labels for *whatever value gets passed in at the call site*. They have no link to any other variable named `email` or `password` anywhere else in the codebase. Arguments are matched to parameters **by position**, not by name:

```js
// login.spec.js — the call site
await loginPage.login(process.env.TEST_EMAIL, process.env.TEST_PASSWORD);
//                     ^^^^^^^^^^^^^^^^^^^^^^  ^^^^^^^^^^^^^^^^^^^^^^^^^
//                     1st argument             2nd argument
```

```js
// LoginPage.js — the function definition
async login(email, password){
//          ^^^^^  ^^^^^^^^
//          1st parameter   2nd parameter
    await this.emailInput.fill(email);       // fills whatever was passed as the 1st argument
    await this.passwordInput.fill(password); // fills whatever was passed as the 2nd argument
}
```

| Position | Argument at the call site | Parameter name inside `login()` | What it actually holds at runtime |
|---|---|---|---|
| 1st | `process.env.TEST_EMAIL` | `email` | the string `dotenv` loaded from `.env`'s `TEST_EMAIL` |
| 2nd | `process.env.TEST_PASSWORD` | `password` | the string `dotenv` loaded from `.env`'s `TEST_PASSWORD` |

By the time `login()` runs, `email` is just a local variable holding that exact string — `.fill(email)` types *whatever is in that variable*, regardless of what it's named. Renaming the parameters to `x`/`y` would behave identically; the descriptive names (`email`/`password`) exist purely for readability, not function.

### 7.2 Why `getByLabel` for the email field but `getByRole('textbox', ...)` for password?

Both fields are `<input>` text controls, but the two locator strategies search for different things — and the app's real markup made them behave differently:

| Strategy | What it actually searches for |
|---|---|
| `getByLabel('X')` | The form control **associated with a `<label>`** whose text is `X` (via `<label for="id">`, or the input nested inside the label) |
| `getByRole('textbox', {name:'X'})` | Any element with ARIA **role `textbox`** (a real text/password `<input>`) whose **accessible name** is `X` |

The email field's `<label>` pointed to exactly one element (the email input), so `getByLabel('Email address')` was unambiguous. The password field's `<label>`, on this app, wraps **two** controls — the password `<input>` *and* the "Show password" eye-icon `<button>` next to it (a common UI pattern). So `getByLabel('Password')` matched both, and Playwright's strict-mode error showed it plainly:

```
getByLabel('Password') resolved to 2 elements:
  1) <input type="password" .../>         — role: textbox
  2) <button aria-label="Show password">  — role: button
```

`getByRole('textbox', {name:'Password'})` adds a **second filter on top of the accessible name**: "only elements whose ARIA role is `textbox`." The eye-icon button's role is `button`, so it's excluded, leaving only the real input. The difference wasn't about field *type* — it was that one label-association happened to be ambiguous on this app's markup and the other wasn't. (You could use `getByRole('textbox', ...)` for the email field too, for consistency — it would work the same since that one was never ambiguous.)

---

## Interview Questions — Page Objects & This Script

**Beginner**
1. What is the Page Object Model and what problem does it solve?
2. What's the difference between a locator and the actual DOM element it points to?
3. What does `async`/`await` do, and why do Playwright's actions need it?

**Intermediate**
4. Why does Playwright recommend `getByRole`/`getByLabel` over CSS selectors, and when would CSS still be the right choice?
5. Explain what the `page` fixture is and why you never see `browser.newPage()` in a `@playwright/test` spec.
6. What does "test isolation" mean in Playwright, and what provides it under the hood?

**Advanced / Scenario-based**
7. Your login test passes locally but fails intermittently in CI with a timeout on the post-login assertion — walk through how you'd debug it (what Playwright tooling would you reach for first?).
8. A teammate writes all locators directly inside the test file instead of a Page Object, saying "it's just one test." What's your case for still using a Page Object here, and when would their approach actually be fine?
9. Why is storing `TEST_EMAIL`/`TEST_PASSWORD` in `.env` better than hardcoding them, and what's the next-level solution for CI pipelines where there's no local `.env` file?

*(Try answering yourself first — we'll review once your login test is passing.)*

---

## Practice Assignment

1. Add `BASE_URL` to `.env` and wire it into `playwright.config.js`.
2. Write `pages/LoginPage.js` yourself, using section 2 as your guide — adjust the locators to match your actual app's login form (use `npx playwright codegen` if you're unsure of the real selectors).
3. Write `tests/ui/login.spec.js` yourself, using section 3 as your guide.
4. Run it with `npx playwright test tests/ui/login.spec.js --headed` and confirm it passes.

Bring back what you wrote (and anything that didn't work) and we'll review it together before moving on to Phase 5 (Locators in depth) or Phase 14 (expanding the Page Object further).
