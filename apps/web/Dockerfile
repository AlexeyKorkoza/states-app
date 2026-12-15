FROM node:24-bookworm-slim AS build

ENV PNPM_HOME="/pnpm"
ENV PATH="${PNPM_HOME}:${PATH}"
ENV HUSKY=0

RUN npm install --global pnpm@10.15.0 && npm cache clean --force

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json apps/api/package.json
COPY apps/web/package.json apps/web/package.json

RUN pnpm install --frozen-lockfile --filter "web..."

COPY tsconfig.base.json ./
COPY apps/web apps/web

RUN pnpm --filter web build

FROM nginxinc/nginx-unprivileged:1.29-alpine

COPY --from=build /app/apps/web/dist /usr/share/nginx/html

EXPOSE 8080
