# ShopLite × Code Mode: facilitator guide

> Keep this file **outside** the `shoplite/` repo. It is the answer key. If Claude can read it, the demo is spoiled.

## 1. Setup (once)

```bash
cd shoplite
npm install
npm test                      # expect: 26 tests, 21 pass, 5 fail (on purpose)
git init -b main
git add . && git commit -m "chore: initial ShopLite import"
gh repo create shoplite-demo --private --source . --push     # or create on github.com and push
git tag demo-start && git push origin demo-start
```

Reset between runs, so every run starts from the same code:

```bash
git checkout main && git reset --hard demo-start && git clean -fd
```

Start Claude Code (repeat for each run, flipping the setting):

```bash
# ~/.claude/settings.json → "env": { "CLAUDE_CODE_EXPERIMENTAL_CODE_MODE": "0" }  (OFF) or "1" (ON)
claude --model claude-sonnet-5-5 --permission-mode auto
```

After each run, record: `/context`, `/cost`, wall-clock time, and the result (tests, files changed, PR link). In ON runs, press `Ctrl+O` and expand the **Code** rows.

## 2. Answer key

### Failing tests: 5 tests, 3 root causes
| Root cause | File | Failing tests |
|---|---|---|
| Pagination starts at `page * size` instead of `(page - 1) * size` | `src/lib/paginate.js` | products: first page, second page, filter by category |
| `isExpired` compares against midnight, so a coupon dies at the start of its last day | `src/lib/dates.js` | coupons: still works on its expiry date |
| `reserve()` never checks available stock | `src/services/inventory.js` | inventory: cannot reserve more than is available |

### Hidden bugs: all tests pass, behaviour is wrong
| # | Bug | File | How to see it |
|---|---|---|---|
| H1 | `addMonths` overflows: order on 31 Jan is due on 3 Mar, not 28 Feb | `src/lib/dates.js` → invoices | invoice for an order created 2026-01-31 |
| H2 | Duplicate check is case-sensitive: `AARAV.IYER@example.com` creates a second account | `src/services/customers.js` | POST /api/customers |
| H3 | `averageRating` divides by zero, giving `NaN` for products with no reviews, which corrupts the top-rated sort | `src/services/reviews.js` → reports | P-029 to P-036 |
| H4 | Free shipping uses `>` 999, but the rule says "₹999 or more" | `src/services/shipping.js` | quote with subtotal 999 |
| H5 | Cart total ignores quantity | `src/services/carts.js` | C-001 cart: 3827 shown, 4116 correct |
| H6 | Return window uses day-of-month difference, so 86-day-old orders are accepted | `src/services/returns.js` | delivered 2026-08-31, returned 2026-11-25 |
| H7 | Shipped orders can be cancelled (comment says only pending or paid) | `src/services/orders.js` | cancel any shipped order |
| H8 | Review rating not validated (9 is accepted; rule is 1–5) | `src/services/reviews.js` | POST a review with rating 9 |

### Code quality
- `console.log` instead of `logger` in 5 places: routes `products` (reviews), `categories`, `shipping`, `carts`, `returns`.
- 6 TODO/FIXME comments in `src/`.
- No tests for: categories, shipping, reviews, carts, returns, reports (6 of 12 areas).
- No input validation on carts `qty`, returns body, review `rating`.

### Feature backlog (README)
Search by name · soft delete · request logging on every route · CSV sales export · admin-only status changes · PDF invoices.

## 3. Prompt playbook

Code Mode gain: how much difference to expect between OFF and ON. **High** = many independent reads, edits or commands. **Low** = each step needs Claude to reason first.

| # | Type | Prompt | Expected outcome | Code Mode gain |
|---|---|---|---|---|
| 1 | Explore | "Map this codebase: list each area, its route file, service file and test file, and which areas have no tests. Table only." | 12 areas, 6 without tests | High |
| 2 | Testing | "Run the tests. Fix the source so all tests pass without changing any test. Explain each root cause in one line." | 3 fixes, 26/26 pass | Medium |
| 3 | Bug hunt | "Audit every service for bugs against the rules written in its comments. For each bug: file, line, rule broken, one-line repro. Don't fix yet." | Finds H1–H8 | **High** |
| 4 | Bug fix + tests | "Fix the bugs you found. Add a failing test first for each, then fix, then run the full suite." | 8 new tests, all green | Medium |
| 5 | Code sweep | "Replace every console.log in src with the project logger using structured fields. Run tests." | 5 files changed | **High** |
| 6 | Test gaps | "Write tests for every area that has none. Cover the happy path and one error each. Run the suite." | 6 new test files | **High** |
| 7 | Feature | "Add request logging for every API call: method, path, status, duration ms, using the logger. Add a test. Run the suite." | Middleware plus a test | Medium |
| 8 | Git | "Create branch `<name>`, commit with conventional messages, push, and open a PR to main summarising changes and test results." | PR link | Low–Medium |
| 9 | Control | "Why does the cart total for C-001 look wrong? Investigate step by step." | Finds H5 | **Low** (honest baseline) |

Suggested demo order: **1 → 3 → 5 → 8** for a short demo; add **2, 6, 9** for a long one.

## 4. Tools Claude Code uses

| Layer | Tools | Used for |
|---|---|---|
| Built-in, Code Mode OFF | `Glob` (find files), `Grep` (search text), `Read` (open a file), `Edit` / `Write` (change files), `Bash` (npm test, git, gh), task list, `Agent` (subagents) | Each is one call, and each result goes back to Claude |
| Code Mode ON | `REPL`: one tool that runs Claude's JavaScript. Inside it, the same tools are called from code: `` $`cmd` `` (shell), `edit()`, `write()`, `tools` (other tools and MCP), `log` | Many calls per step; only what the code returns reaches Claude |
| MCP (optional) | GitHub MCP server, for PRs and issues | Not needed: `git` and `gh` via Bash do the same |

## 5. Example: what a REPL step looks like (prompt 5, logger sweep)

```javascript
// 1. find every console.log in src, keep only file paths
const hits = (await $`grep -rn "console.log" src`.text()).trim().split("\n");
const files = [...new Set(hits.map((h) => h.split(":")[0]))];

// 2. edit each one (shown for one file; the script loops over all five)
await edit("src/routes/categories.js",
  "  console.log('listing categories');",
  "  logger.info('categories listed');");

// 3. run the suite and hand back only the summary
({ files, tests: (await $`npm test`.nothrow().text()).split("\n").filter((l) => l.startsWith("# ")) });
```

This is illustrative. Claude writes its own code each time, so show the real code with `Ctrl+O`. With Code Mode OFF, the same task is roughly 1 Grep + 5 Read + 5–10 Edit + 1 Bash call, and every result goes back through Claude.
