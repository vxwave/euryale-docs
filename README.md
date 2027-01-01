# Euryale documentation

The documentation site of [Euryale](https://github.com/vxwave/Euryale), the shop engine by VXwave. It is static: plain
files, without a database or settings.

## Run it

```bash
docker compose up -d --build
```

Open <http://localhost:8080>. Another port: put `DOCS_PORT=8090` in front.

## Write

The pages are the Markdown files in [`docs/`](docs). To see your changes as you type, with Node.js 22 or later and pnpm 10:

```bash
pnpm install
pnpm dev
```

A new page also needs a line in the sidebar, in [`docs/.vitepress/config.mts`](docs/.vitepress/config.mts). A dead link
fails the build.

When a change in Euryale makes a page wrong, change that page here, and link the two pull requests.

## Put it online

- **With Docker:** build the `Dockerfile`. The site listens on port 8080. Put a proxy with HTTPS in front.
- **On a static host:** run `pnpm build` and upload `docs/.vitepress/dist`. For a site in a folder, such as
  `example.com/docs/`, build it with `DOCS_BASE=/docs/ pnpm build`.

Anyone who can open the site can read it. Put a login in front if that should only be your team.
