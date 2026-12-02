# ShopLite conventions

- ES modules, Node 18+, Express 4. No new dependencies without asking.
- Business logic lives in `src/services/`; routes stay thin.
- Log with `logger` from `src/lib/logger.js` (structured fields), not `console.log`.
- Throw `HttpError` helpers from `src/lib/errors.js`; the app's error handler turns them into responses.
- Money is in rupees with 2 decimals; use helpers in `src/lib/money.js`.
- Tests use `node:test`; run `npm test` before committing. Don't weaken an existing test to make it pass.
- Commit messages: `type(scope): summary`, for example `fix(coupons): ...`.
