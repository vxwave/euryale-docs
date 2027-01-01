# Changing an order

Returns, exchanges, claims and order edits are lists of actions, as in Medusa. Each new action is checked at once and the
answer shows the order as it will be (`order_preview`). Nothing happens to the order, stock or money until it is confirmed.
Then all of it is saved in one transaction, as a new version of the order. The order is locked before anything is read, so
clicking twice confirms once. An order has one open change at a time, and a transfer to another customer besides it.

## Money

`pending_difference` is always what the order costs now, less what was paid, plus what was refunded. Above 0 the
shopper owes it, and the order gets an unpaid payment collection for what isn't authorized yet. Staff can mark that as paid
(`POST /admin/payment-collections/{id}/mark-as-paid`) or forgive it with a credit line. Below 0 the shop owes it, and staff
refund a payment. Nothing is refunded or charged by itself.

A same-price swap costs the shopper nothing. While goods for an exchange or a claim are on their way back, only the rest is
asked for, and `awaited_total` in the summary says what those goods are worth. If they never come, cancel the return: then
the shopper is asked to pay for them. A shop that wants the full price first sets `charge_swaps_first` on its store
(Settings, Store). It counts for orders that change after that.

## Rules

- Goods are taken off the order when staff confirm that they arrived, also damaged ones. Only good ones go back into stock,
  at the return's location, or else where they were sent from. What wasn't tracked when it left is not counted.
- Only goods that were packed, and that aren't on their way back or settled by a claim, can be returned or claimed.
- A refund claim takes the claimed goods that don't come back off the order with a credit line. Medusa leaves the order's
  total as it is, and then nobody sees that money is due. Replacements cost their normal price, as in Medusa. Send
  `unit_price: 0` for a free one.
- When a line gets smaller or cheaper, its discount shrinks with it. Units that are added get no discount, unless
  `POST /admin/order-changes/{id}` sets `carry_over_promotions`. Campaign budgets follow.
- Added goods are taxed at the order's address. A variant without a price in the order's currency is refused, unless staff
  give a `unit_price`. That price includes tax if the shop's prices in that region or currency do.
- More units are reserved with the rules of checkout. `allow_backorder` lets staff promise more than there is.
- A credit line for a refund shrinks when the goods it was for come back, so nobody gets the same money twice.
- A draft order takes no stock and uses no promotion before it is converted. Its tax follows its address. Automatic
  promotions don't apply to it, only the codes that staff add.
- `POST /admin/orders/export` answers with the CSV file. Medusa saves it as a public file, and it holds people's addresses.
- `POST /admin/fulfillments` packs the order's items, so stock and quantities follow. In Medusa they don't.
- A return with a shipping method makes a parcel for the way back (`fulfillments` of the return). No carrier is connected,
  so staff type in its tracking number. It counts as delivered when all goods are received, and is canceled with the
  return, unless it was already sent.

## Returns by shoppers

Shoppers can send goods back with `POST /store/returns`, also without an account. As in Medusa, the order's id is the key:
it has 80 random bits, and only the shopper and staff see it. Besides that, a logged-in customer can only return their own
orders, 20 returns per address and 10 per order are allowed in an hour, and the answer holds nothing that staff wrote. The
shop's own price is used for the return delivery, not the one that is sent. A return by itself moves no stock and no money:
staff confirm what arrives.

## Orders placed as a guest

A customer can ask for an order that was placed as a guest (`POST /store/orders/{id}/transfer/request`). A random token goes
to the email address of the order, and only with it can the transfer be accepted or declined, once. The database only has
the token's hash, and no answer shows it. Set `STORE_URL` for a link to `/order/{id}/transfer/{token}` in your shop.
