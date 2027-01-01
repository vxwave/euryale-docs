# Settings

Euryale reads its settings from the environment, such as a `.env` file next to `docker-compose.yml`. Restart it after a
change. [`.env.example`](https://github.com/vxwave/Euryale/blob/main/.env.example) has them all, ready to copy.

> [!CAUTION]
> **Keep secrets out of Git.** Secret keys, passwords and tokens belong in `.env` on the server, and never in the code or a
> website.

## Needed

| Setting | What it does |
| :--- | :--- |
| `DATABASE_URL` | The PostgreSQL database. `docker-compose.yml` makes it from `POSTGRES_PASSWORD` |
| `JWT_SECRET` | Long and random: `openssl rand -hex 32`. A new one logs everybody out |
| `COOKIE_SECRET` | Another one, made the same way |

## Server

| Setting | Default | What it does |
| :--- | :--- | :--- |
| `PORT` | `9000` | The port that the server listens on |
| `EURYALE_ENV` | `production` | `development` lets you log in without HTTPS, on your own computer only |
| `BEHIND_PROXY` | `false` | `true` with exactly one proxy in front. Login limits depend on it |
| `STORE_CORS` |  | Addresses of the shop's website, with commas between them |
| `ADMIN_CORS` |  | Addresses of an admin that runs somewhere else |
| `AUTH_CORS` |  | Who may log in from a browser. Empty means both lists above |
| `STORE_URL` |  | The website's address, for links in emails |
| `ADMIN_URL` |  | The admin's address, for links in emails |
| `ADMIN_DIR` | `./admin/.output/public` | The folder of the built admin. Docker sets it |

## Staff

| Setting | Default | What it does |
| :--- | :--- | :--- |
| `AUTH_MFA_ENCRYPTION_KEY` |  | Needed for two-step login. If it is lost, only recovery codes still work |
| `RBAC_STRICT` | `true` | `false` lets staff without a role do everything |
| `OIDC_ISSUER` |  | The address of a single sign-on service |
| `OIDC_CLIENT_ID` |  | Its client id |
| `OIDC_CLIENT_SECRET` |  | Its secret |
| `OIDC_CALLBACK_URL` |  | Where the service sends people back to |
| `OIDC_DISPLAY_NAME` | `Single Sign-On (OIDC)` | The text on the button |
| `OIDC_SCOPES` | `openid,email,profile` | What is asked for |
| `OIDC_ALLOW_USER_SIGNUP` | `false` | `true` makes a staff account for anyone who can log in there |
| `OIDC_ALLOW_CUSTOMER_SIGNUP` | `true` | The same, for customers |
| `OIDC_REQUIRE_VERIFIED_EMAIL` | `true` | Refuses emails that the service hasn't checked |

## Payments

[Payments](payments.md) explains how to use these.

| Setting | Default | What it does |
| :--- | :--- | :--- |
| `STRIPE_API_KEY` |  | The secret key, `sk_...` |
| `STRIPE_WEBHOOK_SECRET` |  | The signing secret of the webhook |
| `STRIPE_CAPTURE` | `false` | `true` charges cards at once |
| `STRIPE_PAYMENT_DESCRIPTION` |  | What Stripe calls the payment |
| `STRIPE_PAYMENT_METHOD_CONFIGURATION` |  | A `pmc_...` id, to choose what comes with cards |
| `STRIPE_OXXO_EXPIRES_DAYS` | `3` | Days to pay an OXXO voucher, 1 to 7 |
| `APPLE_PAY_DOMAIN_VERIFICATION` |  | The text of Apple's domain file |
| `PAYPAL_CLIENT_ID` |  | Switches PayPal on |
| `PAYPAL_CLIENT_SECRET` |  | PayPal's secret |
| `PAYPAL_WEBHOOK_ID` |  | The id of the webhook at PayPal |
| `PAYPAL_ENVIRONMENT` | `sandbox` | Or `live` |
| `PAYPAL_CAPTURE` | `false` | `true` takes the money at once |
| `KLARNA_USERNAME` |  | Klarna without Stripe, with `KLARNA_PASSWORD`, `KLARNA_BASE_URL`, `KLARNA_WEBHOOK_SECRET`, `KLARNA_PURCHASE_COUNTRY` and `KLARNA_LOCALE` |
| `AFFIRM_PUBLIC_KEY` |  | Affirm without Stripe, with `AFFIRM_PRIVATE_KEY`, `AFFIRM_BASE_URL` and `AFFIRM_WEBHOOK_SECRET` |
| `EXTERNAL_PAYMENT_PROVIDERS` |  | [A gateway of your own](payments.md#a-gateway-of-your-own), as JSON |

## Email

[Email](email.md) explains how to use these.

| Setting | Default | What it does |
| :--- | :--- | :--- |
| `SMTP_HOST` |  | The mail server. Without it, no email is sent |
| `SMTP_PORT` | `587` | Its port |
| `SMTP_USER` |  | The name to log in with |
| `SMTP_PASS` |  | The password or key |
| `SMTP_FROM` |  | Who emails come from |
| `SMTP_TLS` | `starttls` | Or `tls`. `none` is only for tests on your own computer |

## Files

| Setting | Default | What it does |
| :--- | :--- | :--- |
| `UPLOAD_DIR` | `./uploads` | The folder for uploads |
| `FILE_PUBLIC_URL` | `/static` | The address that files get. Use the full one when the website has another domain |
| `IMAGE_CACHE_DIR` |  | Smaller copies of pictures. Normally `.resized` in `UPLOAD_DIR` |
| `IMAGE_CACHE_MB` | `512` | How much room they may take. `0` keeps none |
| `S3_BUCKET` |  | Stores files at S3, and no longer on disk |
| `S3_ACCESS_KEY_ID` |  | The key for it |
| `S3_SECRET_ACCESS_KEY` |  | Its secret |
| `S3_REGION` | `us-east-1` | Where the bucket is |
| `S3_ENDPOINT` |  | For a service other than Amazon's |
| `S3_PUBLIC_URL` |  | The address that shoppers get files from |
| `S3_PREFIX` |  | A folder inside the bucket |

## Printful

See [Printful](printful.md#switch-it-on).

## Scripts and tests

| Setting | What it does |
| :--- | :--- |
| `EURYALE_PASSWORD` | The password for `user:create`, so that a script doesn't have to type it |
| `TEST_DATABASE_URL` | The database for the tests. They make a schema of their own in it, and remove it again |
