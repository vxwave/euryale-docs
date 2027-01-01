# Modules

Each module is a folder in `modules/` and owns its own tables. Plugins reach them through the container, for example
`c.Orders` or `c.Products`: see [`container/`](https://github.com/vxwave/Euryale/tree/main/container).

## Selling

| Module | What it does |
| :--- | :--- |
| `product` | Products, variants, options, pictures, categories, collections, tags and types |
| `productimport` | Remembers CSV imports until staff confirm them |
| `pricing` | Prices per currency, region, quantity and customer group. Sales with start and end dates |
| `promotion` | Promo codes, automatic discounts, buy X get Y, and campaigns with a budget |
| `cart` | What a shopper wants to buy, with addresses, delivery and tax |
| `order` | Orders and their versions, returns, exchanges, claims, edits and drafts |
| `payment` | Payment sessions, captures, refunds, and the companies that move the money |
| `customer` | Accounts, addresses and groups |
| `search` | Search for shoppers and staff, inside PostgreSQL |

## Stock and delivery

| Module | What it does |
| :--- | :--- |
| `stocklocation` | Warehouses and shops that hold stock |
| `inventory` | How much there is of each item, and what is reserved |
| `fulfillment` | Delivery zones, options and prices, parcels and tracking |

## Setting up the shop

| Module | What it does |
| :--- | :--- |
| `store` | The shop's name, and its currencies and languages |
| `region` | Groups of countries that share a currency and ways to pay |
| `currency` | 163 currencies and their decimals |
| `tax` | Tax rates per country and state |
| `saleschannel` | Decides which website sells which product |
| `translation` | Product texts and more in other languages |
| `apikey` | Publishable keys for websites, and secret keys for scripts |

## Staff and security

| Module | What it does |
| :--- | :--- |
| `user` | Staff accounts and invites |
| `auth` | Passwords, two-step login, single sign-on and sessions |
| `rbac` | Roles and what each may do |
| `audit` | Who changed what, and when |
| `settings` | Saved table views in the admin |

## Behind the scenes

| Module | What it does |
| :--- | :--- |
| `links` | Joins modules, such as a variant and its price |
| `event` | The queue of events, with retries |
| `notification` | Emails, and other messages from plugins |
| `webhook` | Tells other systems about events |
| `file` | Uploads, on disk or S3, and smaller copies of pictures |
| `workflowengine` | A log of what each workflow did |

`rbac`, `audit` and single sign-on are VXwave's own. They are not based on Medusa's paid modules.
