#!/bin/sh
# Start of the backend container (#173, DOCKER_GOALS.md D3, D4): the
# migrations, the base data (roles, permissions, the first Superuser), then
# the app. A failing step stops the container, so its log shows why.
set -e
./node_modules/.bin/prisma migrate deploy
node dist/src/bootstrap
exec node dist/src/main
