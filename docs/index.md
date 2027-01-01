# Euryale

Euryale is the engine behind a webshop. It looks after products, carts, orders, payments and stock, and comes with an admin
for the shop's owner. You build the website that shoppers see, and it talks to Euryale through an API.

- **Small.** One Go program and one PostgreSQL database. Nothing else to run.
- **Sells anywhere.** 250 countries and 163 currencies, with prices, tax and ways to pay for each region.
- **Careful with money.** The order, stock and payment are saved together or not at all.
- **Easy to extend.** Add features for one client as a plugin, without changing the engine.

![The admin, with recent orders in pounds, euros and dollars](assets/admin.png)

It has the same paths and JSON as Medusa v2, so Medusa's clients work with it. [See what differs](medusa.md).

## Where to start

| You want to | Read |
| :--- | :--- |
| Run it on your computer | [Getting started](getting-started.md) |
| Go from an empty shop to a first order | [API](api.md) |
| Put a shop online | [Deployment](deployment.md) |
| Take card payments | [Payments](payments.md) |
| Add a feature for one client | [Plugins](plugins.md) |
| Look up a setting or a command | [Settings](settings.md) and [Commands](commands.md) |

## The three parts

| Repository | What it is |
| :--- | :--- |
| [`Euryale`](https://github.com/vxwave/Euryale) | The engine and the admin |
| [`euryale-starter`](https://github.com/vxwave/euryale-starter) | Copy this for a client's server. It has an example plugin |
| [`euryale-storefront`](https://github.com/vxwave/euryale-storefront) | Copy this for a client's website |

> [!WARNING]
> **Not used by a real shop yet.**
> Stripe, PayPal, Klarna, Affirm, email and S3 have only been tested with stand-ins. Try them with test accounts first.
> Gift cards and delivery areas by postcode don't exist yet.
