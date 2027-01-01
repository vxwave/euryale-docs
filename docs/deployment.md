# Deployment

A shop needs one server for Euryale and PostgreSQL, and a place for its website. A small server with 1 GB of memory is
enough to start with.

For a client's shop, deploy their copy of [`euryale-starter`](https://github.com/vxwave/euryale-starter), not this
repository. The steps are the same, but its service is called `api` and not `euryale`. It also has a ready-made setup with HTTPS and
the website: see "Put it online" in its README.

## With Docker Compose

1. Make `.env` next to `docker-compose.yml`:

   ```bash
   POSTGRES_PASSWORD=...     # letters and numbers only
   JWT_SECRET=...            # openssl rand -hex 32
   COOKIE_SECRET=...         # openssl rand -hex 32, another one
   STORE_CORS=https://www.shop.com
   STORE_URL=https://www.shop.com
   ADMIN_URL=https://api.shop.com/app
   FILE_PUBLIC_URL=https://api.shop.com/static
   ```

2. Start it: `docker compose up -d --build`. It updates the tables by itself.
3. Put a proxy with HTTPS in front, such as Caddy, Traefik or nginx, and point `api.shop.com` at port 9000.
4. Make the owner: `docker compose exec euryale euryale user:create -email owner@shop.com`

**Dokploy or Coolify:** add the repository as a Docker Compose app, fill in the same settings, and point the domain at
port 9000. They take care of HTTPS.

**The website** only has files, so any static host will do. Build it with `pnpm build` and upload `dist/`.

### Previews of shared products, and the sitemap

WhatsApp, Facebook and others don't run the website's code, so they can't see a product's title and picture there.
Euryale has two addresses for that. Both need the website's publishable key in `x-publishable-api-key`, and `STORE_URL`:

| Address | What it answers |
| :--- | :--- |
| `GET /store/previews/products/{handle}` | A small page with the title, description and picture of a product |
| `GET /store/sitemap.xml` | The address of each product that shoppers can see, for search engines |

Let the web server in front of the website send `/sitemap.xml` to the second one, and `/products/...` to the first one when
the visitor is such an app. The `Caddyfile` in `euryale-starter` does both. Pictures only show when `FILE_PUBLIC_URL` was
a full address when they were uploaded.

## Before a real shop opens

- [ ] The site uses HTTPS, and `EURYALE_ENV` is not `development`
- [ ] `BEHIND_PROXY=true` with exactly one proxy in front, or else `false`. Login limits depend on it
- [ ] `STORE_CORS` has the website's real address
- [ ] Stripe uses live keys, and its [webhook](payments.md#the-webhook) works
- [ ] [Email](email.md) is set up, and a test order sent one
- [ ] The owner has two-step login, which needs `AUTH_MFA_ENCRYPTION_KEY`
- [ ] Prices, tax and delivery are right for [each country](regions.md)
- [ ] The database and uploads are backed up every day, and you restored a copy once

## Backups

```bash
docker compose exec -T postgres pg_dump -U euryale -Fc euryale > shop.dump
```

Uploads are in the `uploads` volume, unless you use S3. Keep the secrets somewhere safe too. Without
`AUTH_MFA_ENCRYPTION_KEY`, authenticator apps stop working.

To put a backup back, stop Euryale first:

```bash
docker compose stop euryale
docker compose exec -T postgres pg_restore -U euryale -d euryale --clean --if-exists < shop.dump
docker compose start euryale
```

## Updates

Make a backup, get the new version, and run `docker compose up -d --build`. Tables are updated at the start, and that can't
be undone. To go back to an older version, put the backup back as well.

### PostgreSQL 19

From Euryale 0.1.0, `docker-compose.yml` uses PostgreSQL 19 with a new volume, `postgres19`. A shop that ran on
PostgreSQL 16 keeps its data in the old `postgres` volume, and PostgreSQL 19 can't read it. Move it over once, **before**
`docker compose up` with the new version:

```bash
docker compose stop euryale
docker compose exec -T postgres pg_dump -U euryale -Fc euryale > shop.dump
docker compose down
```

Get the new version, then:

```bash
docker compose up -d postgres
docker compose ps postgres        # wait until it says healthy
docker compose exec -T postgres pg_restore -U euryale -d euryale --no-owner < shop.dump
docker compose up -d --build
```

Check the orders and products in the admin. If something is wrong, go back to the older version: the old volume wasn't
touched. Once all is well, delete it. `docker volume ls` shows its full name, such as `shop_postgres`:

```bash
docker volume rm shop_postgres
```

`docker-compose.yml` no longer names the old volume, so `docker compose down -v` won't remove it.

## Is it running?

`GET /health` answers `OK` when the database works too. Logs go to standard output:

```bash
docker compose logs -f euryale
```

Failed emails and events are in the admin under **Settings** and **Extensions**. They can be sent again from there.

## More than one server

Run one copy of Euryale per shop. Login limits are counted in memory, and jobs from plugins would run on every copy.
