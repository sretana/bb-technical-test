# Stage 1: Build
FROM node:24-alpine AS builder

WORKDIR /app

# Build tools for native dependencies such as bcrypt
RUN apk add --no-cache python3 make g++

COPY package.json package-lock.json ./

RUN npm ci --include=dev

COPY tsconfig.json ./
COPY src ./src

RUN npm run build

RUN npm prune --omit=dev

# Stage 2: Runtime
FROM node:24-alpine AS runtime

WORKDIR /app

ENV NODE_ENV=production

COPY --from=builder --chown=node:node /app/package.json ./
COPY --from=builder --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/dist ./dist

USER node

EXPOSE 3000

CMD ["node", "dist/server.js"]