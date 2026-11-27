# syntax=docker/dockerfile:1
FROM node:24-bookworm-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY . .
RUN --mount=type=tmpfs,target=/root/.npm \
    --mount=type=secret,id=npm_extra_ca \
    if [ -f /run/secrets/npm_extra_ca ]; then \
      export NODE_EXTRA_CA_CERTS=/run/secrets/npm_extra_ca; \
    fi; \
    npm ci && npm run build

FROM node:24-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=8080
COPY --from=build --chown=node:node /app/.next/standalone/ ./
USER node
EXPOSE 8080
CMD ["node", "server.js"]
