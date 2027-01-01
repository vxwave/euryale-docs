# How checkout works

Money and orders stay together, also when something goes wrong. [Architecture](architecture.md#example-completing-a-cart)
shows the steps.

- The order, its stock reservations and the payment record are saved in one transaction.
- Completing a cart twice gives the same order. A cart can only ever have one.
- Stripe is asked before anything is locked, so a slow answer only holds up that one shopper.
- If something sold out or the price changed after the shopper paid, the money goes back by itself. What is owed is
  written down first, and tried again at each webhook and at growing intervals until Stripe confirms it, for up
  to 180 days. The server log says when that keeps failing.
- Captures and refunds that staff make in Stripe's own dashboard are taken over: captures at the webhook, refunds when
  the order is canceled.
- Capture, refund and cancel are saved as pending before Stripe is called, so a crash can't move money twice.
- Canceling an order saves first and refunds after. If Stripe fails then, cancel it again to finish.
