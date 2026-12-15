#!/bin/sh
set -e

echo "Waiting for database..."
while ! nc -z postgres 5432; do
  sleep 1
done

echo "Running migrations..."
npm run db:migrate

echo "Importing data..."
npm run db:import

echo "Starting application..."
exec node dist/main.js
