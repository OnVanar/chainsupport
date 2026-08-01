FROM node:22-alpine AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

FROM base AS deps
WORKDIR /workspace
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/chainsupport/package.json apps/chainsupport/package.json
COPY packages/genesis-core/package.json packages/genesis-core/package.json
RUN pnpm install --frozen-lockfile --filter @vanar/chainsupport...

FROM base AS builder
WORKDIR /workspace
COPY --from=deps /workspace/node_modules ./node_modules
COPY --from=deps /workspace/apps/chainsupport/node_modules ./apps/chainsupport/node_modules
COPY --from=deps /workspace/packages/genesis-core/node_modules ./packages/genesis-core/node_modules
COPY . .
RUN pnpm --filter @vanar/chainsupport build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3101
ENV HOSTNAME="0.0.0.0"
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs
COPY --from=builder --chown=nextjs:nodejs /workspace/apps/chainsupport/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /workspace/apps/chainsupport/.next/static ./apps/chainsupport/.next/static
USER nextjs
EXPOSE 3101
CMD ["node", "apps/chainsupport/server.js"]
