# Printful

Printful prints on demand: shirts, cups, posters and more. With this plugin, a shop sells what its owner designed in
Printful, and Printful prints and sends each order.

## Switch it on

Add it to the shop's `main.go`. The categories are optional. A new product goes into the first one that has a word of the
product's name:

```go
sdk.Run(ctx, os.Args[1:], printful.New(
	printful.Category{Name: "Shirts", Words: []string{"shirt", "hoodie"}},
	printful.Category{Name: "Cups", Words: []string{"mug"}},
))
```

Run `db:migrate`, and set these before `start`:

| Setting | |
| :--- | :--- |
| `PRINTFUL_API_TOKEN` | A private token that may use orders, products and webhooks. Without it, the plugin does nothing |
| `PRINTFUL_STORE_ID` | Only for a token of a whole account |
| `PRINTFUL_WEBHOOK_URL` | Where Printful finds this server, such as `https://api.shop.com`. Without it, orders are checked every 15 minutes and products every hour |
| `PRINTFUL_AUTO_CONFIRM` | `true` sends paid orders to print at once |

## What happens

**Products** come in with their colours, sizes, prices and pictures, and are on sale at once. After that:

- prices, stock and new or removed variants follow Printful
- names, texts, pictures and categories are the shop's own, and are never overwritten
- a product that is deleted or hidden in Printful goes off sale. One that is deleted in the shop stays away

**Delivery** is added for the countries that the shop sells to, as "Standard delivery". Printful works out the price for each
cart. It only counts what Printful prints, so give your own goods another shipping profile and option.

**Orders** become a draft in Printful. Nothing is printed or charged yet. Press **Send to print** on the order when it is
paid, or set `PRINTFUL_AUTO_CONFIRM`. Canceling an order also stops it in Printful, unless it is being printed.

**Parcels** come in with their tracking number, and the shopper gets the usual email.

## Good to know

- The price in Printful must be in the currency of the shop's region. Prices in other currencies are added in the admin.
- When an order is changed after it was placed, change it in Printful too.
- Refunds and returns are done in both places.
- Printful doesn't sign its webhooks. The address has a secret in it, and the plugin only takes an id from the message and
  asks Printful for the rest.
