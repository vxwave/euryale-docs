# Regions, tax and delivery

Euryale knows 250 countries and 163 currencies. To sell in a country, set up four things:

| | What it decides | Where |
| :--- | :--- | :--- |
| **Region** | Currency and ways to pay | Settings, Regions |
| **Price** | What a product costs in that currency | The product's page |
| **Delivery zone** | Delivery options and what they cost | Settings, Shipping |
| **Tax region** | The tax rate | Settings, Regions |

A country can be in one region only. The examples use a secret key:

```bash
export API=http://localhost:9000 KEY=sk_...
```

## 1. Region

```bash
curl -X POST $API/admin/regions -u "$KEY:" -H 'Content-Type: application/json' -d '{
  "name": "Netherlands and Belgium",
  "currency_code": "eur",
  "countries": ["nl", "be"],
  "payment_providers": ["pp_system_default"]
}'
```

## 2. Prices

Give each variant a price in the region's currency. Without one, shoppers there can't buy it. Euryale never converts
prices by itself. For many products, export them as CSV, fill in the new column, and import the file.

## 3. Delivery

In the admin, add the countries to a delivery zone of your warehouse, then add an option with a price. Zones can be a
country, a state or a city. Areas by postcode don't work yet.

## 4. Tax

```bash
curl -X POST $API/admin/tax-regions -u "$KEY:" -H 'Content-Type: application/json' -d '{
  "country_code": "nl",
  "provider_id": "tp_system",
  "default_tax_rate": { "name": "BTW", "code": "BTW", "rate": 21 }
}'
```

**Without a tax region, no tax is charged.** Which rates a client owes abroad is a question for their accountant.

### Prices with or without tax

Shoppers in the UK and EU must see prices with VAT. In the US and Canada, tax is added at checkout. Choose per currency:

```bash
curl -X POST $API/admin/price-preferences -u "$KEY:" -H 'Content-Type: application/json' -d '{
  "attribute": "currency_code", "value": "eur", "is_tax_inclusive": true
}'
```

Now €121 stays €121, of which €21 is VAT.

### States and provinces

In the US and Canada, tax depends on the state. Make a tax region for the country first, then one for each state, with the
country's as its parent:

```json
{ "country_code": "us", "province_code": "us-ca", "parent_id": "txreg_...",
  "default_tax_rate": { "name": "California", "code": "CA", "rate": 7.25 } }
```

The address needs the same code in `province`, in small letters. City and county taxes aren't added by themselves.

## Good to know

- Amounts are in the main unit: `145` is £145.00, and `1500` is ¥1,500.
- Yen and some other currencies have no smaller unit, and Kuwaiti dinar has three decimals. Euryale handles both.
- Some countries have no postcodes. The website should not insist on one: see `src/lib/countries.ts` in the storefront.
- Some countries are under sanctions. The sample shop leaves out Russia, Belarus, Iran, North Korea, Syria and Cuba.

## Prices with tax on product pages

Add `region_id` and `country_code` to a product request, and `province` where rates differ inside a country:

```
GET /store/products?region_id=reg_...&country_code=gb
```

Each `calculated_price` then also has `calculated_amount_with_tax` and `calculated_amount_without_tax`, and the same for
`original_amount`. They are left out for a region with `automatic_taxes` off.
