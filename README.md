# Solflare QA E2E

Automated end-to-end and API tests for [Solflare](https://solflare.com), covering wallet management, portfolio calculations, API validation, and test reliability.

## Test coverage

The project contains three complementary testing layers:

| Test suite | Stack | What it covers |
|---|---|---|
| **UI tests** | WebdriverIO + Mocha | Create a wallet and add two additional wallets using the same recovery phrase through "Show or hide wallets". |
| **API tests** | Mocha + Axios + Zod | Verify portfolio calculations, validate API response structures, and check that invalid requests are rejected. |
| **Mutation tests** | WebdriverIO | Inject six controlled bugs into the page to verify that the UI test detects them. |

## Test execution overview

The test suites can run independently or as part of a combined workflow:

```text
UI tests ───────────────┐
                       ├── Allure report
API tests ─────────────┘

Mutation tests ─────────── Mutation scorecard
```

- **UI tests** interact with the live Solflare website using WebdriverIO.
- **API tests** send requests directly to the live Solflare API.
- **Mutation tests** inject six controlled UI bugs to verify that the UI test catches them.
- **Allure** collects UI and API results, including execution steps, logs, and failure artifacts.

All tests use the actual Solflare website and API rather than mocked application responses.

---

## Getting started

### Prerequisites

- Node.js **22.19 or newer** (TypeScript files run directly, without a build step).
- Chrome and/or Firefox.

### Installation

```bash
npm install
```

### Environment configuration (optional)

Copy `.env.example` to `.env` and configure a fixed wallet password:

```env
TEST_PASSWORD=YourPassword123!
```

If `TEST_PASSWORD` is not set, each run generates a new random password and logs a warning.

---

## Running tests

### UI tests

| Command | Description |
|---|---|
| `npm test` | Run UI tests in Chrome with a visible browser window. |
| `npm run test:chrome` | Same as above, with Chrome explicitly selected. |
| `npm run test:firefox` | Run UI tests in Firefox. |
| `npm run test:headless` | Run UI tests in headless Chrome (see known limitations). |
| `npm run test:firefox:headless` | Run UI tests in headless Firefox. |
| `npm run test:ci` | Run UI tests and save WebdriverIO and driver logs to `logs/`. |

### API tests

| Command | Description |
|---|---|
| `npm run test:api` | Run API tests independently. |

### Combined execution

| Command | Description |
|---|---|
| `npm run test:all` | Run UI tests followed by API tests, keeping results in one Allure report. |

### Mutation testing

| Command | Description |
|---|---|
| `npm run test:mutation` | Run the mutation scorecard (approximately seven UI test runs, taking a few minutes). |

### Utilities

| Command | Description |
|---|---|
| `npm run report` | Build and open the Allure report. |
| `npm run typecheck` | Run TypeScript checks without executing tests. |

### Runtime options

Options can be combined:

```bash
npm test -- --browser=firefox --headless
```

Run the UI test with a single injected mutation:

```bash
npm test -- --mutation=first-toggle-off
```

The API base URL can be overridden using `API_BASE_URL`.

Default:

```text
https://wallet-api.solflare.com
```

---

## Project structure

```text
wdio.conf.ts                 WebdriverIO configuration
.mocharc.api.json            Mocha API test configuration
allurerc.mjs                 Allure report configuration (tree: UI tests / API tests)

test/
├── specs/
│   └── wallet-phrases.e2e.ts UI test specification
│
├── pages/                    Page objects and UI interactions
│   └── BasePage              Centralized click and typing operations
│
├── data/                     Test data (password)
│
├── utils/
│   ├── logger.ts             Per-test logging and report attachments
│   └── mutations.ts          Fake bugs used by mutation testing
│
└── api/
    ├── config.ts             Base URL, test addresses, and tolerances
    ├── client.ts             Axios client with random Bearer UUID, attaches requests/responses to the report
    ├── hooks.ts              Labels every API test as "API tests" in the report
    ├── endpoints.ts          API endpoint functions
    ├── schemas.ts            Zod response schemas
    ├── money.ts              Exact decimal arithmetic
    └── specs/                API test specifications

scripts/
└── mutation-test.ts          Mutation scorecard runner
```

---

## Test scenarios

### 1. UI — Wallet creation and recovery phrase management

**Specification:** `test/specs/wallet-phrases.e2e.ts`

The test follows the 14 steps of the test case, with each step represented individually in the Allure report.

At the end, it verifies that the recovery phrase contains exactly three wallets:

- The originally created wallet.
- The first additional wallet.
- The second additional wallet.

Wallets are compared by their addresses, not just by their count.

### 2. API — Portfolio token calculations

**Endpoint:** `GET /v3/portfolio/tokens/{address}`

For each test address, the test verifies:

- The sum of `price × amount` across all tokens equals `value.total`.
- `tokensValue + stocksValue` equals `total`.

### 3. API — Portfolio balance aggregation

**Endpoint:** `POST /v2/portfolio/balances`

The test verifies that:

- Net worth equals the sum of wallet values returned in the same response.
- Net worth also equals the sum of the portfolio totals calculated in the token calculations scenario.

### 4. API — Negative cases

Invalid requests are checked against the expected HTTP status codes:

| Scenario | Expected status |
|---|---|
| Missing or invalid authorization header | `403` |
| Invalid address or network | `400` |
| Missing `pubkeys` | `400` |
| Unsupported currency | `422` |

For a detailed explanation of the API scenarios and their calculations, see [API test documentation](docs/api-tests.md).

---

## Design decisions

The implementation favors explicit test steps, centralized logging, and reliable assertions over unnecessary abstraction.

| Area | Approach | Reason |
|---|---|---|
| **Page objects** | One method per test step. | Keeps the specification readable and aligned with the original test case. |
| **Selectors** | Prefer `data-testid` where available. | Reduces dependence on UI structure and styling. |
| **UI logging** | All clicks and typed values go through `BasePage`. | Ensures consistent, readable interaction logs. Passwords are masked as `*****`. |
| **Wallet verification** | Compare wallet addresses, not just the total count. | Prevents incorrect wallets from passing the test. |
| **API validation** | Validate responses with Zod before using their values. | Detects unexpected response structure changes with clear errors. |
| **Money calculations** | Use `decimal.js` for arithmetic. | Avoids floating-point precision errors when summing monetary values. |
| **API assertions** | Use separate tolerances for same-response and cross-request comparisons. | Accounts for live price changes between requests. |
| **HTTP error handling** | Axios uses `validateStatus: () => true`. | Allows negative tests to assert on 4xx responses directly, without exceptions. |
| **Mutation testing** | Inject controlled bugs and verify that each causes the UI test to fail. | Tests the effectiveness of the test itself, not just the application. |

### Monetary tolerances

Two tolerances are used:

- **Same response:** `1e-6`, since values originate from the same API response.
- **Separate requests:** the larger of `$0.01` or `0.5%`, accounting for live market price fluctuations.

### Mutation testing

Six controlled mutations are available. Each mutation introduces a fake bug into the test's own browser tab.

The mutation scorecard runs the UI test against each mutation and verifies that all six are detected.

---

## Test reporting

UI and API results are written to `allure-results/`.

Generate and open the report:

```bash
npm run report
```

### Report contents

**UI tests**
- Each test case step appears individually.
- Failed steps are highlighted in red.
- Failed tests include the page HTML and full test log.
- Screenshots and HTML snapshots are also saved in `artifacts/`.

**API tests**
- Tests appear in separate suites, organized by endpoint.

### Combining UI and API results

Both `npm test` and `npm run test:api` clear `allure-results/` before execution.

To keep UI and API results together in a single report, use:

```bash
npm run test:all
```

Note that this command stops if the UI test fails, so API tests will not run in that case.

---

## Continuous integration

GitHub Actions runs `.github/workflows/tests.yml` on every push to `main`, on every pull request, and manually from the **Actions** tab (**Run workflow**).

Steps:
1. Install dependencies with `npm ci` and run the type check.
2. Run the UI test in headless Firefox in CI mode, so logs are written to `logs/`.
3. Run the API tests, even if the UI test failed.
4. Build one Allure report from both results and upload it as the `allure-report` artifact (kept for 14 days).
5. If anything failed, also upload `artifacts/` and `logs/` as `failure-artifacts`.

To view a report, open the run in the **Actions** tab, download `allure-report` from **Artifacts**, unzip it and run:

```bash
npx allure open <path-to-unzipped-allure-report>
```

Optional: add a `TEST_PASSWORD` repository secret (**Settings → Secrets and variables → Actions**). Without it, each run uses a random password.

---

## Known limitations

- **Headless Chrome:** Solflare blocks headless Chrome with `403`/`429` responses. Use headless Firefox (`npm run test:firefox:headless`) or a visible Chrome window instead.
- **Live environment dependency:** Tests run against the actual Solflare website and API. Changes or outages on their side can cause failures unrelated to this project.
- **Combined execution:** `npm run test:all` stops on a UI test failure, preventing the API tests from running.