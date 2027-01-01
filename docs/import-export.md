# Import and export

## Export products

`POST /admin/products/export` answers with a CSV file in Medusa's format, with every product, option, price per currency and
region, image, tag, category, sales channel and stock flag. It takes the filters of `GET /admin/products`.

## Import products

To import, send the file to `POST /admin/products/import`, or upload it first and send its `file_key` to
`POST /admin/products/imports`. The answer says how many products it would create and update, and how many are the same
already. `POST /admin/products/imports/{transaction_id}/confirm` starts it in the background, and
`GET /admin/products/imports/{transaction_id}` says how it went. Everything is imported or nothing. A file can have 10 MB.

- Products are found by id and then by handle, variants by id, SKU and then options. Only what differs is written, so
  importing an export changes nothing.
- An empty cell leaves a value alone, but an empty price removes that price, and empty image, tag, category and channel
  cells remove what is missing. Without the column, nothing is touched. Variants that aren't in the file stay.
- Prices for a quantity or customer group have no column. They stay as they are and are not exported.
- Tags, categories, channels, types, collections and regions must exist already.
- Text that a spreadsheet would run as a formula gets an apostrophe in front, which an import takes away again.

## Customers and stock

`POST /admin/customers/export` (`{"format": "json"}` for JSON) and `POST /admin/inventory-items/export` work the same way.
