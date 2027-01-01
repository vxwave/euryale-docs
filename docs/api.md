# API

There are two APIs. The **Store API** (`/store`) is for the shop's website, and the **Admin API** (`/admin`) for staff and
scripts. Paths and JSON are the same as in Medusa v2, so its [Store](https://docs.medusajs.com/api/store) and
[Admin](https://docs.medusajs.com/api/admin) references apply. See
[what differs](medusa.md).

## Keys

| Key | Goes in | For |
| :--- | :--- | :--- |
| `pk_...` | `x-publishable-api-key: pk_...` | The website. Everyone may see it |
| `sk_...` | `Authorization: Basic sk_...`, or `curl -u "sk_...:"` | Scripts. **It opens the whole shop, so never put it in a website** |

## From an empty shop to an order

This needs a running Euryale, `curl` and [`jq`](https://jqlang.org). First make both keys:

```bash
export API=http://localhost:9000
export SK=$(go run ./cmd/euryale api-key:create -title "Tutorial")
```

<!-- tutorial -->
```bash
admin() { curl -sS --fail-with-body "$API/admin/$1" -u "$SK:" -H 'Content-Type: application/json' "${@:2}"; }

# Every new shop has a sales channel and a publishable key
CHANNEL=$(admin sales-channels | jq -r '.sales_channels[0].id')
PK=$(admin 'api-keys?type=publishable' | jq -r '.api_keys[0].token')

# A region: the UK, in pounds, paid by hand
REGION=$(admin regions -d '{"name": "United Kingdom", "currency_code": "gbp", "countries": ["gb"],
  "payment_providers": ["pp_system_default"]}' | jq -r .region.id)

# A warehouse that serves the sales channel
PLACE=$(admin stock-locations -d '{"name": "Doncaster"}' | jq -r .stock_location.id)
admin stock-locations/$PLACE/sales-channels -d "{\"add\": [\"$CHANNEL\"]}" > /dev/null
admin stock-locations/$PLACE/fulfillment-providers -d '{"add": ["manual_manual"]}' > /dev/null

# Delivery in the UK for £4.99
admin stock-locations/$PLACE/fulfillment-sets -d '{"name": "Post", "type": "shipping"}' > /dev/null
SET=$(admin "stock-locations/$PLACE?fields=*fulfillment_sets" | jq -r '.stock_location.fulfillment_sets[0].id')
ZONE=$(admin fulfillment-sets/$SET/service-zones -d '{"name": "UK", "geo_zones": [{"type": "country", "country_code": "gb"}]}' |
  jq -r '.fulfillment_set.service_zones[0].id')
PROFILE=$(admin shipping-profiles | jq -r '.shipping_profiles[0].id')
admin shipping-options -d "{\"name\": \"Standard\", \"service_zone_id\": \"$ZONE\", \"shipping_profile_id\": \"$PROFILE\",
  \"provider_id\": \"manual_manual\", \"price_type\": \"flat\",
  \"type\": {\"label\": \"Standard\", \"description\": \"2 to 4 days\", \"code\": \"standard\"},
  \"prices\": [{\"currency_code\": \"gbp\", \"amount\": 4.99}]}" > /dev/null

# A mug for £12
VARIANT=$(admin products -d "{\"title\": \"Mug\", \"status\": \"published\", \"sales_channels\": [{\"id\": \"$CHANNEL\"}],
  \"options\": [{\"title\": \"Colour\", \"values\": [\"Blue\"]}],
  \"variants\": [{\"title\": \"Blue\", \"options\": {\"Colour\": \"Blue\"}, \"manage_inventory\": false,
    \"prices\": [{\"currency_code\": \"gbp\", \"amount\": 12}]}]}" | jq -r '.product.variants[0].id')
```

Now be the shopper:

<!-- tutorial -->
```bash
store() { curl -sS --fail-with-body "$API/store/$1" -H "x-publishable-api-key: $PK" -H 'Content-Type: application/json' "${@:2}"; }

# What is for sale, with prices
store "products?region_id=$REGION&fields=title,*variants.calculated_price" | jq '.products[0].title'

# Two mugs in a cart, with an address
CART=$(store carts -d "{\"region_id\": \"$REGION\", \"email\": \"jo@example.com\"}" | jq -r .cart.id)
store carts/$CART/line-items -d "{\"variant_id\": \"$VARIANT\", \"quantity\": 2}" > /dev/null
store carts/$CART -d '{"shipping_address": {"first_name": "Jo", "last_name": "Smith", "address_1": "1 Mill Lane",
  "city": "Doncaster", "postal_code": "DN7 6AA", "country_code": "gb"}}' > /dev/null

# Choose the delivery
OPTION=$(store "shipping-options?cart_id=$CART" | jq -r '.shipping_options[0].id')
store carts/$CART/shipping-methods -d "{\"option_id\": \"$OPTION\"}" > /dev/null

# Pay, and place the order
PAY=$(store payment-collections -d "{\"cart_id\": \"$CART\"}" | jq -r .payment_collection.id)
store payment-collections/$PAY/payment-sessions -d '{"provider_id": "pp_system_default"}' > /dev/null
store carts/$CART/complete -X POST | jq '{type, number: .order.display_id, total: .order.total}'
```

```json
{ "type": "order", "number": 1, "total": 28.99 }
```

The order is now in the admin. With Stripe, `payment-sessions` answers with a `client_secret`, and the shopper pays on the
website before `complete`.

`complete` can also answer `"type": "cart"` with an `error`, for instance when the payment was declined. Always check
`type`. When no answer comes, ask again: the same cart never gives two orders.

## Lists

| Ask for | With |
| :--- | :--- |
| 20 items, skipping 40 | `?limit=20&offset=40` |
| Newest first | `?order=-created_at` |
| Only some fields | `?fields=id,title` |
| Extra fields | `?fields=+metadata,*variants` |
| A filter | `?status=published`, or `?created_at[$gte]=2026-01-01` |
| Text in another language | `?locale=fr-FR`, or the header `x-medusa-locale: fr-FR` |

A filter that a list doesn't know gives an error, so a typing mistake never shows everything.

## Errors

```json
{ "type": "invalid_data", "message": "Send an email and a variant_id" }
```

| Status | What it means |
| ---: | :--- |
| 400 | Something in the request is wrong. The message says what |
| 401 | The key or login is missing or wrong |
| 403 | This member of staff doesn't have the role for it |
| 404 | It doesn't exist |
| 409 | Someone else is changing the same thing. Try again |
| 429 | Too many attempts. Wait a little |
