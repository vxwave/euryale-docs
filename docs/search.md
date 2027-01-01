# Search

`POST /store/search` finds products for shoppers, with the body and answer of Medusa's search module, so its InstantSearch
adapter can use it. `GET /admin/search` looks through everything that staff can open. Both need nothing but Postgres.

```json
{"entity": "product", "filters": {"q": "blue shrit", "tags.value": ["Summer"]}, "pagination": {"take": 20},
 "search_options": {"facets": ["type.value", "options.values.value"]}}
```

- It finds the start of words, words without their accents, SKUs and barcodes with or without dashes, English plurals, and
  words with a typing mistake when nothing else is found. A SKU comes first, then titles, then the rest.
- Shoppers only find published products in their key's sales channels. Every translation can be found too.
- Triggers in the database keep the index right, in the same transaction as the change, whatever makes that change.
  `POST /admin/search-indexes/product/reindex` builds it again. `db:migrate` does that by itself when it has to.
- One request can have 20 queries of 200 letters and 10 words. A query stops after 2 seconds, a request after 5, and 5
  searches run at once. The rest wait up to 3 seconds and then get 429.
- With 50,000 variants of 10,000 products on 4 cores, a search takes 3 to 40 ms, or 80 ms for three misspelt words. With
  50,000 products it takes up to 140 ms. Saving one product takes 3 ms longer, and rebuilding the index 8 seconds.
  Measure it with `SEARCH_SPEED=1 go test ./tests -v -run SearchSpeed`.

## Differences from Medusa

Products are searchable without any setup. No Postgres extension is needed, because typing mistakes
are found with a table of words cut into three letters. A rebuild works in place, so there is no `swap`. Highlighting, cursors
and vectors are refused, as in Medusa's Postgres provider. Also refused are `distinct`, `$like`, and range and stats facets. The
`/admin/index` routes, which Medusa has deprecated, show and rebuild the same index.
