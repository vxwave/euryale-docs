# Email

Euryale sends email through any mail server that speaks SMTP. These settings are for [Resend](https://resend.com).

## Set it up

1. In Resend, open **Domains**, add the shop's domain, and put the DNS records that it shows at your domain provider.
   Wait until Resend says that the domain is verified.
2. Open **API Keys** and create a key that may only send. Resend shows it once.
3. Put this in the shop's `.env`, and keep that file out of Git:

   ```bash
   SMTP_HOST=smtp.resend.com
   SMTP_PORT=465
   SMTP_TLS=tls
   SMTP_USER=resend
   SMTP_PASS=re_...                             # the key
   SMTP_FROM="My Shop <orders@example.com>"     # an address of the verified domain
   ADMIN_URL=https://example.com/app            # for links in the emails
   STORE_URL=https://example.com
   ```

4. Send yourself a test, then restart the shop:

   ```bash
   euryale email:test -to you@example.com
   ```

5. Place a test order. The order email should arrive within a minute.

Some hosts block port 465. Then use `SMTP_PORT=2465`, or `SMTP_PORT=2587` with `SMTP_TLS=starttls`.

## When an email doesn't arrive

| What you see | What to do |
| --- | --- |
| `smtp authentication failed` | `SMTP_USER` must be `resend`, and `SMTP_PASS` the whole key |
| `MAIL FROM failed`, or a message about the domain | Verify the domain of `SMTP_FROM` in Resend |
| `smtp connect failed` | The host blocks the port. Try the other ports above |
| It was accepted but isn't there | Look in spam, and under **Emails** in Resend |

## How sending works

Emails never hold a request up. The event is saved in the transaction that caused it, a worker in the server turns it into
an email, and another sends it. When the mail server is down, it tries 9 times over about two days, with growing waits.
After that the status is `failure`, with the reason in `last_error`. `GET /admin/notifications?status=failure` lists them,
and `POST /admin/notifications/{id}/resend` sends one again. An address that doesn't exist is not tried again. A crash at
the wrong moment can send an email twice, but never loses one that belongs to an atomic workflow.

Tokens and codes are encrypted with a key made from `JWT_SECRET` until the email is sent, and then deleted. They are never
logged or shown. After a change of `JWT_SECRET`, waiting emails with a token fail.

## Which emails are sent

| Email | Event |
| :--- | :--- |
| A new password | `auth.password_reset` |
| A code to check an email address | `auth.verification_requested` |
| An invite for staff | `user.user.invite.token_generated` |
| Order received | `order.placed` |
| Order canceled | `order.canceled` |
| Parcel sent, with tracking | `shipment.created` |
| Money paid back | `payment.refunded` |
| Return asked for, and received | `order.return_requested`, `order.return_received` |
| Order moved to an account | `order.transfer_requested`, with a link to `STORE_URL/order/{order_id}/transfer/{token}` |

`no_notification` on an order, parcel or return keeps it quiet.

Without `SMTP_HOST`, no email is sent. Each one is saved in PostgreSQL and marked as failed.
