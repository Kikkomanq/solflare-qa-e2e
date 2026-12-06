# API tests

Tests for two endpoints of the Solflare wallet API (`https://wallet-api.solflare.com`).

```bash
npm run test:api     # 10 tests
npm run report       # open the Allure report
```

## 1. Big picture

```mermaid
flowchart LR
    M["npm run test:api<br/>mocha + .mocharc.api.json"] -- "node --import=tsx<br/>runs .ts directly" --> S
    subgraph S["test/api/specs"]
        T1[portfolio-tokens.spec.ts]
        T2[portfolio-balances.spec.ts]
    end
    S --> E["endpoints.ts<br/>getTokens / postBalances"]
    E --> C["client.ts<br/>axios + Bearer uuid4"]
    C -- HTTPS --> API[(wallet-api.solflare.com)]
    S --> Z["schemas.ts<br/>zod: check the shape"]
    S --> D["money.ts<br/>exact sums"]
    M -- allure-mocha --> AR[(allure-results/)]
```

The API tests run on plain Mocha, not WebdriverIO: WebdriverIO opens a browser for every spec file, and these tests don't need one. Both write to `allure-results/`, so one report can show both.

| File | Job |
|---|---|
| `.mocharc.api.json` | Mocha settings: which files, tsx, 30 s timeout, Allure + spec reporters |
| `test/api/config.ts` | base URL, the 2 test addresses, networks, request timeout, tolerances |
| `test/api/client.ts` | builds the HTTP client |
| `test/api/endpoints.ts` | one function per endpoint, plus a valid default request body |
| `test/api/schemas.ts` | expected response shapes (zod) |
| `test/api/money.ts` | exact money sums and the cross-request tolerance |
| `test/api/specs/*.spec.ts` | the tests |

## 2. The client

```ts
createApiClient()                       // Authorization: Bearer <new random uuid4>
createApiClient(null)                   // no Authorization header
createApiClient('Bearer not-a-uuid')    // exactly this header
```

The real app sends a random uuid4 per install, so each spec file creates one client = one "install".

`validateStatus: () => true` tells axios never to throw on 4xx/5xx. A `400` comes back as a normal response, and the test checks `res.status` itself. No try/catch needed.

## 3. Responses are checked with zod first

```ts
const body = TokensResponseSchema.parse(res.data)
```

- Shape OK: `body` is returned, fully typed.
- Shape wrong: the test fails with the exact place, for example `tokens[2].totalUiAmount: expected number, received string`.
- `price` is `.nullish()`: some tokens have no price. They count as $0.
- Fields the tests don't use are ignored, so new fields in the API don't break the tests.

## 4. Scenario 1: total portfolio value

`GET /v3/portfolio/tokens/{address}?network=mainnet`, run once for each of the 2 addresses.

```mermaid
flowchart TB
    G["GET tokens for one address"] --> P["TokensResponseSchema.parse()"]
    P --> A1{"sum of price × totalUiAmount<br/>== value.total ?"}
    P --> A2{"tokensValue.total + stocksValue.total<br/>== value.total ?"}
```

The sum is done with **decimal.js** (`sumTokenValues` in `money.ts`). Plain JavaScript numbers are binary floats (`0.1 + 0.2 = 0.30000000000000004`), and small errors add up over many tokens.

## 5. Scenario 2: net worth

`POST /v2/portfolio/balances` with both addresses. The body is built by `balancesBody(ADDRESSES)`; each address gets a `1` in front, as the API expects:

```json
{ "pubkeys": ["196Y3j…", "17eXxD…"], "currency": "usd", "general": true, "network": "mainnet" }
```

**Test A, one response only:** both wallets are returned, and the wallet values add up to `netWorth`.

**Test B, compared with Scenario 1:** `netWorth` equals the two `value.total` values from the tokens endpoint added together.

```mermaid
sequenceDiagram
    participant T as Test B
    participant A as wallet-api
    par at the same time
        T->>A: POST balances (both addresses)
    and
        T->>A: GET tokens, address 1
    and
        T->>A: GET tokens, address 2
    end
    A-->>T: netWorth
    A-->>T: value.total (address 1)
    A-->>T: value.total (address 2)
    T->>T: netWorth ≈ total 1 + total 2
```

`Promise.all` sends the 3 requests at the same time, so prices have less time to change between them.

Test B fetches the Scenario 1 totals again instead of reusing values from the other spec file. Tests that share data break when run alone or in a different order.

## 6. Tolerances

| Comparing | Allowed difference | Why |
|---|---|---|
| numbers in the **same** response | `0.000001` | the server did the math once; only rounding noise |
| numbers from **different** requests | the larger of $0.01 and 0.5% | prices are live and can move between requests |

Examples for the cross-request tolerance: $1 → $0.01, $4.43 → $0.022, $100 → $0.50.

## 7. Negative cases

| Endpoint | Request | Expected |
|---|---|---|
| tokens | no Authorization header | 403 |
| tokens | `Bearer not-a-uuid` | 403 |
| tokens | address `notAnAddress` | 400, message contains "invalid public key" |
| tokens | `network=notanetwork` | 400, message contains "network" |
| balances | body without `pubkeys` | 400, message contains "pubkeys" |
| balances | `currency: "xyz"` | 422, error "Unsupported currency" |

## 8. Debugging

- Run one file: `npx mocha --node-option import=tsx test/api/specs/portfolio-tokens.spec.ts`. Don't add `--config .mocharc.api.json`: Mocha would add the config's spec list and run all files.
- In VS Code use the "API: all tests" or "API: current spec file" configuration from the README. It sets `--timeout 0`, so a breakpoint doesn't make the test time out.
- Use another API host: set `API_BASE_URL` before running.
