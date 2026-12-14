# syntax=docker/dockerfile:1

# ==============================================================================
# Stage 1: Build Production Static Bundle (Vite + TypeScript)
# ==============================================================================
FROM node:22-alpine AS builder

WORKDIR /build

COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci

COPY . .
RUN npm run build

# ==============================================================================
# Stage 2: Minimal Non-Root Nginx Runtime Image (UID 101)
# ==============================================================================
FROM nginxinc/nginx-unprivileged:1.27-alpine

LABEL org.opencontainers.image.title="BookHub Web" \
      org.opencontainers.image.description="React 19 + Vite SPA frontend for BookHub online bookstore"

USER root

RUN apk add --no-cache tzdata

ENV TZ=Asia/Ho_Chi_Minh

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY docker/40-generate-runtime-config.sh /docker-entrypoint.d/40-generate-runtime-config.sh
RUN sed -i 's/\r$//' /docker-entrypoint.d/40-generate-runtime-config.sh \
    && chmod 755 /docker-entrypoint.d/40-generate-runtime-config.sh

COPY --from=builder --chown=101:101 /build/dist /usr/share/nginx/html

USER 101:101

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD wget -qO- http://127.0.0.1:8080/healthz | grep -q "ok" || exit 1

STOPSIGNAL SIGQUIT
