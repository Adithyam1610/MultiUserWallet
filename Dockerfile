# Multi-stage Dockerfile for BlueVault Digital Wallet on Render
# Stage 1: Build the Vite React Frontend
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependency manifests
COPY package*.json ./

# Install all dependencies (including devDependencies needed for vite build)
RUN npm ci

# Copy project files
COPY . .

# Build the frontend to /app/dist
RUN npm run build

# Stage 2: Production Runtime
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=10000

# Copy package manifests and install production dependencies
COPY package*.json ./
RUN npm ci --omit=dev

# Copy built static frontend from builder stage
COPY --from=builder /app/dist ./dist

# Copy backend server files
COPY server.ts ./
COPY server ./server
COPY src/types.ts ./src/types.ts

# Non-root user for security
USER node

# Expose Render default port
EXPOSE 10000

# Start server
CMD ["node", "--loader", "tsx", "server.ts"]
