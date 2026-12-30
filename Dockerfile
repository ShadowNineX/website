# syntax=docker/dockerfile:1
# Build the static journal, then serve only the compiled site.
FROM oven/bun:1 AS build
WORKDIR /app
COPY package.json bun.lock ./
COPY patches ./patches
RUN bun install --frozen-lockfile --ignore-scripts
COPY . .
RUN bun run build
RUN bun build scripts/profile/schedule.ts --target=bun --outfile=.astro/refresh.js

FROM oven/bun:1-slim AS runtime
WORKDIR /app
COPY --from=caddy:2-alpine /usr/bin/caddy /usr/bin/caddy
COPY --from=build /app/dist ./dist
COPY --from=build /app/.astro/refresh.js /app/.astro/profile-art.json ./
COPY Caddyfile /etc/caddy/Caddyfile
RUN chown 65534:65534 dist/github
ENV HOME=/tmp
EXPOSE 80
USER 65534:65534
CMD ["sh", "-c", "bun refresh.js & exec caddy run --config /etc/caddy/Caddyfile --adapter caddyfile"]
