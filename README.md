# Lingerie shop

Self-hosted lingerie shop for customers in Mexico: website plus Instagram Shop, one product and stock database.
Storefront demo for LOE Boutique (Mérida, Yucatán).

```
apps/backend/      Medusa v2: products, variants, stock, orders, admin (/app)
apps/storefront/   Next.js storefront (es-MX). Reads Medusa, or data/catalog.json in mock mode
data/              Sample catalog shared by the Medusa seed and the mock demo
infra/             Docker Compose for development
scripts/           Demo deploy to GitHub Pages
```

## Run the dev project (Docker or Podman)

```bash
npm run dev            # = docker compose -f infra/docker-compose.dev.yml up --build
```

The first start installs dependencies, migrates, seeds the demo catalog and creates an admin user (a few minutes).

| What | URL |
| --- | --- |
| Storefront (live from Medusa) | http://localhost:8000 |
| Medusa Admin | http://localhost:9000/app (user `admin@example.com`, password `cambia-esta-clave`, or set `ADMIN_EMAIL` / `ADMIN_PASSWORD` before the first start) |
| Store API | http://localhost:9000/store/... (needs the publishable key the seed writes to the `shared` volume) |

Change stock or prices in the Admin and reload the storefront: it reads live, with no cache.

- Stop: `npm run dev:down`. Start over (wipes the database, seed and installed deps): `npm run dev:reset`
- Podman: `systemctl --user start podman.socket`, then `export DOCKER_HOST=unix:///run/user/$UID/podman/podman.sock` and use `docker compose` or `docker-compose`
- Postgres and Redis are not published to the host; the app ports bind to 127.0.0.1 only

## Mock demo (no backend)

The same storefront, reading `data/catalog.json`. Bag, checkout (card or OXXO) and the inventory panel are simulated in the browser; nothing is charged or stored.

```bash
npm run demo:dev       # http://localhost:8000, mock mode
npm run demo:build     # static files in apps/storefront/out/
```

### Publish to GitHub Pages

Live demo: https://robertovallado.github.io/eshop-boilerplate/

```bash
npm run demo:deploy -- RobertoVallado/eshop-boilerplate
```

The script builds the mock demo and force-pushes **only the built files** to the `gh-pages` branch, which GitHub Pages serves. Run it again after any storefront change. It works for any `<owner>/<repo>` and uses your `gh` login.

The demo is marked `noindex` and every page says it is a demo with sample data.

## Catalog data

`node data/generate-catalog.mjs` regenerates `data/catalog.json` (8 styles, 167 variants, sample stock). Prices are MXN centavos with IVA included. The Medusa seed converts them, since Medusa v2 stores amounts in major units.
