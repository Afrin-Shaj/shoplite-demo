# ShopLite API

Order, catalogue and fulfilment API for a small online store (India, prices in ₹, 18% GST).

## Run

```bash
npm install
npm start          # http://localhost:3000/health
npm test           # node's built-in test runner
```

Node 18 or later. Data is in-memory, seeded from `src/data/*.json`, and resets on restart.

## Layout

```
src/
  app.js            express app, routers, error handler
  db.js             in-memory tables
  lib/              logger, errors, validation, money, dates, pagination
  services/         business logic, one file per domain
  routes/           HTTP routes, one file per domain
  data/             seed data
tests/              node:test suites
```

## API

| Area | Endpoints |
|---|---|
| Products | `GET /api/products?page&pageSize&category`, `GET/DELETE /api/products/:id`, `POST /api/products`, `GET/POST /api/products/:id/reviews` |
| Categories | `GET /api/categories`, `GET /api/categories/:id` |
| Customers | `GET/POST /api/customers`, `GET /api/customers/:id`, `GET /api/customers/:id/orders` |
| Orders | `GET/POST /api/orders`, `GET /api/orders/:id`, `POST /api/orders/:id/cancel`, `PATCH /api/orders/:id/status` |
| Coupons | `GET /api/coupons/:code`, `POST /api/coupons/:code/check` |
| Inventory | `GET /api/inventory/:productId`, `POST .../reserve`, `POST .../release`, `GET /api/inventory/low-stock` |
| Invoices | `GET /api/invoices/:orderId` |
| Shipping | `POST /api/shipping/quote` |
| Carts | `GET /api/carts/:customerId`, `POST /api/carts/:customerId/items`, `DELETE /api/carts/:customerId/items/:productId` |
| Returns | `GET/POST /api/returns` |
| Reports | `GET /api/reports/sales`, `/top-rated`, `/restock` |

## Backlog

- Search products by name (`GET /api/products?q=`)
- Soft delete for products
- Request logging for every API call (method, path, status, duration)
- CSV export of the sales report
- Admin-only order status changes
- PDF invoices
