# Payments

Each region has its own ways to pay, as in Medusa. A payment method shows at checkout when three things are true:

1. The server has its settings.
2. It is switched on for the region, in the admin under **Settings**.
3. The website can show it. `euryale-storefront` can show the manual one and everything through Stripe.

## Ways to pay

| Method | Provider | Currency |
| :--- | :--- | :--- |
| Cards | `pp_stripe_stripe` | Most |
| Apple Pay | `pp_stripe_apple_pay` | Most |
| Google Pay | `pp_stripe_google_pay` | Most |
| Klarna | `pp_stripe_klarna` | Depends on the country |
| Affirm | `pp_stripe_affirm` | USD, CAD |
| iDEAL, Netherlands | `pp_stripe_ideal` | EUR |
| Bancontact, Belgium | `pp_stripe_bancontact` | EUR |
| Przelewy24, Poland | `pp_stripe_przelewy24` | EUR, PLN |
| BLIK, Poland | `pp_stripe_blik` | PLN |
| OXXO, Mexico | `pp_stripe_oxxo` | MXN |
| PromptPay, Thailand | `pp_stripe_promptpay` | THB |
| Klarna without Stripe | `pp_klarna_klarna` | Depends on the country |
| Affirm without Stripe | `pp_affirm_affirm` | USD |
| PayPal and Pay Later | `pp_paypal_paypal` | Most, see PayPal's list |
| By hand: invoice, bank transfer or testing | `pp_system_default` | Any |

`pp_stripe_stripe` also shows wallets and other methods that are switched on in Stripe's dashboard, if they can hold money.
Stripe refuses a method in a currency that it doesn't take, so only switch on what fits the region.

## Set up Stripe

1. In Stripe's dashboard, turn on test mode and copy both keys.
2. Give the server the secret one, and restart it:

   ```bash
   STRIPE_API_KEY=sk_test_...
   ```

3. Give the website the other one, from the same account: `VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...`
4. Switch on `Card (Stripe)` for the region.
5. Pay with one of Stripe's test cards, any future date and any 3 digits:

   | Card | What happens |
   | :--- | :--- |
   | `4242 4242 4242 4242` | It works |
   | `4000 0025 0000 3155` | The bank asks the shopper to confirm |
   | `4000 0000 0000 9995` | It is declined |

### The webhook

**A real shop needs it.** Without it, a shopper who pays and then closes the page gets no order, and an OXXO voucher never
becomes one. At Stripe, send these events to `https://YOUR_API/hooks/payment/stripe_stripe`:

- `payment_intent.succeeded`
- `payment_intent.amount_capturable_updated`
- `payment_intent.payment_failed`
- `payment_intent.canceled`
- `refund.failed`

Put the signing secret that Stripe shows in `STRIPE_WEBHOOK_SECRET`. One webhook covers every Stripe method.

On your own computer, Stripe's command line tool can pass them on:

```bash
stripe listen --forward-to localhost:9000/hooks/payment/stripe_stripe
```

### When the money is taken

Cards are only held at first, and charged when staff capture the payment. That must happen within 7 days. Set
`STRIPE_CAPTURE=true` to charge at once. Klarna, Affirm and the local methods always charge at once.

### Other settings

| Setting | What it does |
| :--- | :--- |
| `STRIPE_PAYMENT_DESCRIPTION` | What Stripe's dashboard and receipts call the payment |
| `STRIPE_PAYMENT_METHOD_CONFIGURATION` | A `pmc_...` id from Stripe, to choose what comes with cards |
| `STRIPE_OXXO_EXPIRES_DAYS` | Days to pay an OXXO voucher, 1 to 7. Normally 3 |
| `APPLE_PAY_DOMAIN_VERIFICATION` | The text of Apple's domain file |

## Set up PayPal

PayPal is an optional plugin, as in Medusa, and needs the shop's own PayPal keys. Without them the shop works as before,
with no PayPal. The server switches it on by itself when `PAYPAL_CLIENT_ID` is set. A client's own
backend adds `paypal.New()` from `github.com/vxwave/Euryale/plugins/paypal` to its plugins.

1. In PayPal's developer dashboard, make an app in **Sandbox** and copy its client id and secret.
2. Give them to the server, and restart it:

   ```bash
   PAYPAL_CLIENT_ID=...
   PAYPAL_CLIENT_SECRET=...
   ```

3. Switch on `PayPal` for the region.
4. Pay with one of the sandbox's personal test accounts.

The session's `data.id` is a PayPal order. The website gives it to PayPal's buttons in `createOrder`, and completes the
cart once the shopper has approved it. `euryale-storefront` can't show PayPal yet.

### The webhook

**A real shop needs it**, for the same reason as Stripe's. In the app's settings at PayPal, add a webhook for
`https://YOUR_API/hooks/payment/paypal_paypal` with these events:

- `CHECKOUT.ORDER.APPROVED`
- `PAYMENT.AUTHORIZATION.CREATED`
- `PAYMENT.AUTHORIZATION.VOIDED`
- `PAYMENT.CAPTURE.COMPLETED`
- `PAYMENT.CAPTURE.DENIED`

Put the webhook's id, which PayPal shows next to it, in `PAYPAL_WEBHOOK_ID`. Euryale asks PayPal to check each message,
and trusts none without it.

### When the money is taken

As with cards, PayPal only holds the money at first, and staff capture it. PayPal keeps it for 29 days, but only promises
the full amount for the first 3. Set `PAYPAL_CAPTURE=true` to take it at once.

Sometimes PayPal accepts a capture but waits for the money, as with an eCheck. The payment then stays uncaptured, and
staff see that they shouldn't ship yet. The webhook records it once the money is there, or staff capture it again.

| Setting | What it does |
| :--- | :--- |
| `PAYPAL_ENVIRONMENT` | `sandbox`, the normal one, or `live` |
| `PAYPAL_CAPTURE` | `true` to take the money when the shopper pays |

## A gateway of your own

Connect Adyen or a local bank with a small web service in any language. Add it in the admin under **Extensions**,
or in `EXTERNAL_PAYMENT_PROVIDERS`:

```json
[{ "id": "adyen", "name": "Adyen", "base_url": "https://pay.example.com", "signing_secret": "a long random text" }]
```

Euryale sends a `POST` to `/initiate`, `/update`, `/authorize`, `/capture`, `/refund`, `/cancel`, `/delete` and `/status`
of that address:

```json
{ "action": "capture", "provider_id": "pp_ext_adyen", "session_id": "payses_01...", "amount": 145,
  "currency_code": "gbp", "idempotency_key": "...", "data": {} }
```

Answer with a `status` (`pending`, `requires_more`, `authorized`, `captured`, `canceled` or `error`) and any `data` to get
back next time. Answer `{"refused": true, "message": "..."}` when it can't be done and no money moved.

- Check the `X-Euryale-Signature` header: `t=TIME,v1=HASH`, where the hash is HMAC-SHA256 of `TIME.BODY`.
- Use `idempotency_key`. Euryale asks again when an answer got lost, and the shopper must not pay twice.

What happens when things go wrong: [How checkout works](checkout.md).
