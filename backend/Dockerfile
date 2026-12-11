# syntax=docker/dockerfile:1
# The EffSync backend for production (#173, DOCKER_GOALS.md D2, D3).
# Built by docker-compose.prod.yml; on its own: docker build -t effsync-backend backend
# Debian (glibc), as in CI and development, so Prisma's engine and bcrypt's
# prebuilt binary fit without a compiler.
FROM node:22-bookworm-slim AS base
# Prisma's engine needs OpenSSL
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl \
  && rm -rf /var/lib/apt/lists/*
WORKDIR /app

# compiles the app (with the dev dependencies: Nest CLI, TypeScript)
FROM base AS build
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npx prisma generate && npm run build

# the runtime dependencies only, with the generated Prisma client
FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force
COPY prisma/schema.prisma ./prisma/schema.prisma
COPY prisma.config.ts ./
RUN npx prisma generate

FROM base AS runtime
ENV NODE_ENV=production \
  PORT=3000 \
  UPLOAD_DIR=./uploads
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
# the migrations that `prisma migrate deploy` applies at start (no seeds)
COPY package.json prisma.config.ts ./
COPY prisma/schema.prisma ./prisma/schema.prisma
COPY prisma/migrations ./prisma/migrations
COPY --chmod=755 docker-entrypoint.sh ./
# the uploads live on a volume (D8); the folder belongs to the app's user
RUN mkdir -p uploads && chown node:node uploads
USER node
EXPOSE 3000
# the app redirects plain HTTP in production, so the check says it came
# through the proxy over HTTPS (D7)
HEALTHCHECK --interval=15s --timeout=5s --start-period=60s --retries=4 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health',{headers:{'x-forwarded-proto':'https'}}).then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
ENTRYPOINT ["./docker-entrypoint.sh"]
