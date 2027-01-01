# Architecture

Euryale is one Go program that talks to one PostgreSQL database. This page shows how a request moves through it.

## The layers

```text
Request
  ↓
api             checks who is asking, reads the request
  ↓
coreflows       workflows that need several modules
  ↓
modules         one part of the shop each
  ↓
framework/dal   tables, filters, transactions
  ↓
PostgreSQL
```

Workflows also send events. Workers pick them up for emails, webhooks and plugins.

| Folder | What is in it |
| :--- | :--- |
| `api/` | The routes: `admin`, `store`, `auth` and `hooks`. They read the request, call a workflow and answer |
| `coreflows/` | Workflows, such as completing a cart. They also run the background workers |
| `modules/` | 30 modules, each with `models/`, `dtos/`, `migrations/` and a service. See [Modules](modules.md) |
| `framework/` | What everything shares: database, events, exact numbers, totals, HTTP |
| `container/` | Makes each module once and connects them |
| `sdk/` | What [plugins](plugins.md) use, and the commands |
| `cmd/euryale/` | The program. It only calls the SDK |
| `admin/` | The owner's admin, in Nuxt 4. The server serves it at `/app/` |
| `tests/` | Tests through the HTTP API, on a real database. `tests/parity` has the parity tests |

Modules don't call each other. A product doesn't know its price: `modules/links` joins them, and a workflow puts them
together. So one module can change without the others.

## Example: completing a cart

1. The website calls `POST /store/carts/{id}/complete`.
2. Euryale asks Stripe whether the cart was paid.
3. It starts a transaction and locks the cart.
4. It saves the order, the stock, the payment and an `order.placed` event together.
5. The website gets the order.
6. A worker sends the email afterwards.

- **All or nothing.** If the last item sold out in the meantime, nothing is saved and the money goes back.
- **Safe to repeat.** Completing a cart twice gives the same order.
- **Never waits with a lock.** Stripe is asked before the transaction, so a slow answer holds up one shopper only.

## Events

A workflow saves its events in its own transaction, so an order can't exist without its event. Workers read them from
PostgreSQL and try each up to 6 times. Emails, webhooks and plugins work this way.

An event can arrive twice, for instance after a crash. A subscriber must be able to handle that. Events hold ids and not
whole objects, so load what you need.

## Money

Amounts are exact fractions, never floating-point numbers. `145` means £145.00, not pence. Only `framework/totals` adds up
a cart or an order, so the shop, the admin and the emails always agree.

## Who may call what

| Path | For | Needs |
| :--- | :--- | :--- |
| `/store/*` | Shop websites | A publishable key, `pk_...` |
| `/admin/*` | Staff and scripts | A login or a secret key, `sk_...`. Roles are checked, and changes go in the audit log |
| `/auth/*` | Logging in | Nothing, but attempts are limited |
| `/hooks/*` | Payment companies | Their signature |

Next: [Modules](modules.md), or [how checkout keeps money and orders together](checkout.md).
