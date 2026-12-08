FROM node:26.14.0-alpine AS base
RUN npm install -g pnpm@12.25.1
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

FROM base AS builder
# Vite inlines these values into the bundle; changing them requires a rebuild.
ARG VITE_API_URL
ARG VITE_MEDIA_URL
ENV VITE_API_URL=$VITE_API_URL \
  VITE_MEDIA_URL=$VITE_MEDIA_URL
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm build

FROM nginxinc/nginx-unprivileged:1.27-alpine AS runner
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz >/dev/null || exit 1
