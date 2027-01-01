# Differences from Medusa

Euryale has the paths and JSON of Medusa 2.25.5. Its answers were compared with 3,294 recorded ones: 81% are the same, and
the others differ on purpose. This page says how.

Some parts have their own list: [search](search.md#differences-from-medusa), [logins](staff.md#how-logins-are-kept-safe) and
[changing an order](order-changes.md).

## Not there yet

- Gift cards
- Delivery prices worked out by a carrier, except with [Printful](printful.md) or a plugin of your own
- Delivery areas by postcode

## Carts and promotions

- A cart change locks the cart and runs in one transaction. Too many changes to one cart at once give a 409.
- A cart only takes variants that its sales channel sells, at most 250 lines, and at most 4 KB of metadata per line.
- A withdrawn product stays in the cart at its old price until the shopper removes it.
- A promotion code stays on the cart, and counts once the cart qualifies. Codes work in any case, at most 20 per cart.
  After 30 wrong codes in 15 minutes an address has to wait.
- A fixed discount includes tax when the prices of its currency do, unless `is_tax_inclusive` says otherwise: "£5 off" takes
  £5 off what the shopper pays. Medusa takes off £5 before tax. Discounts on delivery are saved without tax.
- A promotion rule about something that carts don't have never matches, also not with "ne".
- `max_quantity` can be left out: "each" then counts all units, and Buy X get Y applies once.
- `POST /store/carts/{id}/customer` refuses a cart that already belongs to another customer's account.

## Prices and tax

- Prices below 0 and currencies that don't exist are refused.
- Lines of the same variant count together for bulk prices, and a quantity that has no price is refused.
- Customer group prices are only for customers with an account. Medusa gives them to anyone who types the email.
- Tax rates are exact decimals from 0 to 100.
- Payments are rounded to what the currency can hold.

## Products

- Deleting a variant also deletes its prices. Medusa leaves them behind.
- Variant routes check that the variant belongs to the product in the path.
- An export answers with the file itself. Medusa sends a link later.
- An import leaves a variant alone that isn't in the file. Medusa deletes it.

## Stock and delivery

- Stock is locked while it is reserved, so two shoppers can't take the last item.
- An order line is reserved at one location. If no single location has enough, checkout says that it sold out.
- Moving a reservation checks the full quantity at the new location.
- Delivery options need a country. Medusa lists those of every country when there is none.
- Deleting a delivery zone or option also deletes its prices.

## Requests

- Deleting something that doesn't exist answers 404. Medusa answers 200.
- A filter or parameter that doesn't exist is refused.
- `$and` and `$or` take up to 20 clauses per group, such as `$or[0][field]=val`.
- Any query stops after 15 seconds, and query strings over 8 KB are refused.
- Undoing a region change puts its countries back.
- Customers can't change the email they log in with through `POST /store/customers/me`.
- Workflows run inside one process. A crash half way through doesn't undo the steps that were finished.

## Modules that are left out

- `caching`: Postgres answers fast enough on one server, and nothing can be out of date. Shops can cache store answers over HTTP.
- `locking`: row locks and advisory locks in Postgres do this, and `framework/keylock` makes work on one cart queue up.
- `analytics`: nothing in the shop needs it. A shop's website can call an analytics service itself.
- `index`: search has its own index, and filters on linked modules are done by the routes.
- `POST /store/payment-collections/{id}/payment-sessions/{session_id}` hands data from the shop's website to the payment
  provider. Neither Stripe nor the manual provider reads any, so the route would only store what shoppers send.
- `POST /store/shipping-options/{id}/calculate` exists, but the manual provider only has fixed prices and refuses it. Medusa
  gives a 500 there, and Euryale a 400.
