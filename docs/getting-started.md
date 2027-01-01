# Getting started

Run Euryale on your own computer and open a sample shop. For a real server, see [Deployment](deployment.md).

## With Docker

You need [Docker](https://docs.docker.com/get-docker/).

```bash
git clone https://github.com/vxwave/Euryale.git && cd Euryale

cat > .env <<EOF
POSTGRES_PASSWORD=$(openssl rand -hex 16)
JWT_SECRET=$(openssl rand -hex 32)
COOKIE_SECRET=$(openssl rand -hex 32)
EURYALE_ENV=development
EOF

docker compose up -d --build
docker compose exec euryale euryale user:create -email you@example.com
```

Type a password, then log in at <http://localhost:9000/app/>. Go on with [Add a sample shop](#add-a-sample-shop).

## Without Docker

You need Go 1.25 or later and PostgreSQL 16 or later. Run this in the `Euryale` folder:

```bash
export DATABASE_URL='postgres://USER:PASSWORD@localhost:5432/euryale?sslmode=disable'
export JWT_SECRET=$(openssl rand -hex 32)
export COOKIE_SECRET=$(openssl rand -hex 32)
export EURYALE_ENV=development
export STORE_CORS=http://localhost:5173

go run ./cmd/euryale db:migrate
go run ./cmd/euryale user:create -email you@example.com
go run ./cmd/euryale start
```

`user:create` asks for a password. The server listens on port 9000, and `http://localhost:9000/health` answers `OK`.

Keep the two secrets for next time, for instance in `.env`. New ones log everybody out.

### The admin

Build it once. You need Node.js 26 and pnpm. Node.js 26 no longer ships corepack, so install pnpm with `npm install -g pnpm@10`:

```bash
cd admin && pnpm install && pnpm generate
```

Restart the server, and log in at <http://localhost:9000/app/>. When you work on the admin itself, `pnpm dev` runs it at
<http://localhost:5174/app/> and reloads as you type.

## Add a sample shop

[`euryale-storefront`](https://github.com/vxwave/euryale-storefront) is a finished shop website. Its seed script fills
Euryale with four shoes, stock, delivery options and three regions.

1. Make a secret key, and copy what it prints:

   ```bash
   go run ./cmd/euryale api-key:create -title "Setup"
   ```

   With Docker: `docker compose exec euryale euryale api-key:create -title "Setup"`

2. In the `euryale-storefront` folder:

   ```bash
   pnpm install
   ADMIN_SECRET_KEY="sk_..." pnpm run seed
   pnpm dev
   ```

3. Open <http://localhost:5173>.

With Docker, put `STORE_CORS=http://localhost:5173` in `.env` and run `docker compose up -d` first. Otherwise the browser
may not call Euryale.

## When something goes wrong

| What you see | What to do |
| :--- | :--- |
| `set DATABASE_URL first` | Set it in the same terminal |
| The browser says that CORS blocked a request | Add the website's exact address to `STORE_CORS`, or the admin's to `ADMIN_CORS`, and restart |
| You log in, and are logged out at once | On `http://localhost`, set `EURYALE_ENV=development`. On a server, use HTTPS |
| `/app/` says 404 | Build the admin, and check `ADMIN_DIR` |
| A product isn't in the shop | It must be published, in the sales channel of the website's key, and have a price in the region's currency |
| Checkout has no delivery options | The country needs a delivery zone. See [Regions, tax and delivery](regions.md) |

Next: [make your first order with the API](api.md), or [add a plugin](plugins.md).
