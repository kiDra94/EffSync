# syntax=docker/dockerfile:1
# EffSync's manuals (#49, #50, DOCS_GOALS.md H2): the VitePress build, served
# by nginx under /help/. The app's language files come in as the build
# context "locales" (docker-compose.prod.yml), for the labels (H5).
FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
COPY --from=locales . /locales
# H7: the operations manual only when asked for
ARG DOCS_OPERATIONS=false
ENV EFFSYNC_LOCALES=/locales \
  DOCS_OPERATIONS=${DOCS_OPERATIONS}
RUN npm run build

# nginx without root, on port 8080
FROM nginxinc/nginx-unprivileged:1.27-alpine AS runtime
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/.vitepress/nginx/security-headers.conf /etc/nginx/security-headers.conf
COPY --from=build /app/.vitepress/dist /usr/share/nginx/html/help
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=5s --retries=4 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/help/ || exit 1
