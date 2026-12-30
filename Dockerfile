# syntax=docker/dockerfile:1
# Build the static journal, then serve only the compiled site.
FROM oven/bun:1 AS build
WORKDIR /app
COPY package.json bun.lock ./
COPY patches ./patches
RUN bun install --frozen-lockfile --ignore-scripts
COPY . .
RUN bun run build

FROM caddy:2-alpine AS runtime
WORKDIR /app
COPY --from=build /app/dist ./dist
COPY Caddyfile /etc/caddy/Caddyfile
EXPOSE 80
USER 65534:65534
