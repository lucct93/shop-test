FROM node:18-alpine AS base

# Install pnpm
RUN npm install -g pnpm@9

FROM base AS dependencies

WORKDIR /app

# Copy workspace and package files
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY web/package.json ./web/
COPY shared/package.json ./shared/

# Install dependencies
RUN pnpm install --frozen-lockfile

FROM base AS build

WORKDIR /app

# Copy dependencies
COPY --from=dependencies /app/node_modules ./node_modules
COPY --from=dependencies /app/web/node_modules ./web/node_modules
COPY --from=dependencies /app/shared/node_modules ./shared/node_modules

# Copy source
COPY web ./web
COPY shared ./shared
COPY pnpm-workspace.yaml package.json ./

# Build
ARG NEXT_PUBLIC_API_URL=http://localhost:4000
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV INTERNAL_API_URL=http://api:4000
ENV SKIP_BUILD_STATIC_GENERATION=true

WORKDIR /app/web
RUN pnpm build

FROM base AS runtime

WORKDIR /app

# Copy built files and dependencies
COPY --from=build /app/web/.next ./web/.next
COPY --from=build /app/web/package.json ./web/
COPY --from=build /app/web/node_modules ./web/node_modules
COPY --from=build /app/shared ./shared
COPY --from=build /app/node_modules ./node_modules

WORKDIR /app/web

EXPOSE 3000

ENV NODE_ENV=production

CMD ["pnpm", "start"]
