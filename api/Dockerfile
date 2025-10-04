FROM node:18-alpine AS base

# Install pnpm
RUN npm install -g pnpm@9

FROM base AS dependencies

WORKDIR /app

# Copy workspace and package files
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY api/package.json ./api/
COPY shared/package.json ./shared/

# Install dependencies
RUN pnpm install --frozen-lockfile

FROM base AS build

WORKDIR /app

# Copy dependencies
COPY --from=dependencies /app/node_modules ./node_modules
COPY --from=dependencies /app/api/node_modules ./api/node_modules
COPY --from=dependencies /app/shared/node_modules ./shared/node_modules

# Copy source
COPY api ./api
COPY shared ./shared
COPY pnpm-workspace.yaml package.json ./

# Build
WORKDIR /app/api
RUN pnpm build

FROM base AS runtime

WORKDIR /app

# Copy built files
COPY --from=build /app/api/dist ./api/dist
COPY --from=build /app/api/package.json ./api/
COPY --from=build /app/shared ./shared
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/api/node_modules ./api/node_modules
COPY --from=build /app/pnpm-workspace.yaml ./
COPY --from=build /app/package.json ./

WORKDIR /app/api

EXPOSE 4000

CMD ["node", "dist/api/src/index.js"]
