# =============================================================================
# Smart Luck Controller - Frontend Dockerfile
# Designed for dynamic IP environments: the running image has NO baked-in
# hostname or IP. Service discovery happens at runtime via the
# INTERNAL_API_URL env var (defaulting to the docker-compose service name).
# =============================================================================

FROM node:20-alpine AS base

# -----------------------------------------------------------------------------
# Install dependencies only when needed
# -----------------------------------------------------------------------------
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

# -----------------------------------------------------------------------------
# Build
# -----------------------------------------------------------------------------
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Disable telemetry
ENV NEXT_TELEMETRY_DISABLED=1

# IMPORTANT: We intentionally do NOT bake NEXT_PUBLIC_API_URL into the build.
# All API calls use relative URLs, which the Next.js server reverse-proxies
# to the backend container via INTERNAL_API_URL at runtime. This makes the
# image portable across different host IPs and networks.
RUN npm run build

# -----------------------------------------------------------------------------
# Runtime
# -----------------------------------------------------------------------------
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# wget for healthcheck
RUN apk add --no-cache wget

RUN addgroup --system --gid 1001 nodejs \
 && adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public

# Leverage Next.js standalone output to keep the image small
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT=3000
# Bind to all interfaces so Docker can route traffic regardless of host IP.
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
