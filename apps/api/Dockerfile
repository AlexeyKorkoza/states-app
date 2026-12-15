FROM node:24-bookworm-slim AS base

ENV PNPM_HOME="/pnpm"
ENV PATH="${PNPM_HOME}:${PATH}"
ENV HUSKY=0

RUN npm install --global pnpm@10.15.0 && npm cache clean --force

WORKDIR /app

FROM base AS build

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json

RUN pnpm install --frozen-lockfile --filter "api..."

COPY tsconfig.base.json ./
COPY apps/api apps/api

RUN pnpm --filter api build
RUN pnpm --filter api deploy --prod --legacy /out

FROM node:24-bookworm-slim AS runtime

RUN apt-get update \
  && apt-get install --yes --no-install-recommends netcat-openbsd \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY --from=build --chown=node:node /out/package.json ./package.json
COPY --from=build --chown=node:node /out/dist ./dist
COPY --from=build --chown=node:node /out/data ./data
COPY --from=build --chown=node:node /out/node_modules ./node_modules
COPY --chown=node:node --chmod=600 apps/api/.env .env
COPY --chmod=755 apps/api/entrypoint.sh /entrypoint.sh

USER node

ENTRYPOINT ["/entrypoint.sh"]
