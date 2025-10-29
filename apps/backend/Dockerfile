FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
WORKDIR /app

# Install dependencies based on the preferred package manager
COPY package*.json ./
COPY apps/backend/package*.json ./apps/backend/
RUN npm ci

# Development image
FROM base AS dev
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

WORKDIR /app/apps/backend

EXPOSE 3001

CMD ["npm", "run", "start:dev"]

# Production image
FROM base AS prod
WORKDIR /app

# Copy built application
COPY --from=deps /app/node_modules ./node_modules
COPY . .

WORKDIR /app/apps/backend

# Build the application
RUN npm run build

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nestjs -u 1001

USER nestjs

EXPOSE 3001

CMD ["npm", "run", "start:prod"]