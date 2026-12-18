#!/bin/sh
# Dev startup: install deps, migrate, seed once, create the admin user once, then run Medusa with hot reload.
set -e

if [ ! -d node_modules/@medusajs/medusa ] || [ package.json -nt node_modules/.installed ]; then
  echo "Installing backend dependencies..."
  npm install --no-audit --no-fund
  touch node_modules/.installed
fi

echo "Running migrations..."
npx medusa db:migrate

MARKER=/shared/.seeded
if [ ! -f "$MARKER" ]; then
  echo "Seeding demo catalog..."
  npm run seed
  npx medusa user -e "$ADMIN_EMAIL" -p "$ADMIN_PASSWORD" || true
  touch "$MARKER"
fi

exec npx medusa develop --host 0.0.0.0 --port 9000
