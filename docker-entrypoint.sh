#!/bin/sh
set -e

# Ensure the .bin directory exists and create symlink for prisma CLI
mkdir -p node_modules/.bin
if [ ! -f "./node_modules/.bin/prisma" ]; then
  ln -s "../prisma/build/index.js" "./node_modules/.bin/prisma"
fi

# Add node_modules/.bin to PATH so prisma command can be found
export PATH="./node_modules/.bin:$PATH"

# Set DATABASE_URL for Prisma
export DATABASE_URL="file:/data/songseerr.db"

# Debug: Print environment variables
echo "Environment variables:"
echo "DATABASE_URL: $DATABASE_URL"

# Verify the database file exists and is writable
if [ ! -f /data/songseerr.db ]; then
  echo "Creating new database file at /data/songseerr.db"
  touch /data/songseerr.db
fi

# Run Prisma migrations
echo "Running Prisma migrations..."
npx prisma migrate deploy

# Debug: Check if migrations were successful
if [ $? -eq 0 ]; then
  echo "Prisma migrations completed successfully"
else
  echo "Prisma migrations failed"
  exit 1
fi

if [ -f /app/prisma/seed.js ]; then
  echo "Seeding database..."
  node /app/prisma/seed.js 2>/dev/null || echo "Seed skipped (may already exist)"
fi

echo "Launching SongSeerr..."
exec "$@"
