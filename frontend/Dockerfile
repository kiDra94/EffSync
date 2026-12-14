# syntax=docker/dockerfile:1
# The EffSync frontend for production (#173, DOCKER_GOALS.md D2, D5): the
# Vite build, served by nginx, which also forwards /api and /socket.io to
# the backend, so the app runs on one origin.
FROM node:24-bookworm-slim AS build
WORKDIR /app
# the test browsers of Cypress and Playwright aren't needed for the build
ENV CYPRESS_INSTALL_BINARY=0 \
  PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# same origin: /api and the page's own host for Socket.IO (src/config/urls.js)
ENV VITE_API_URL=/api \
  VITE_WS_URL= \
  VITE_DEV_MODE=false
RUN npm run build

# nginx without root, on port 8080
FROM nginxinc/nginx-unprivileged:1.27-alpine AS runtime
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY security-headers.conf /etc/nginx/security-headers.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=5s --retries=4 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1
