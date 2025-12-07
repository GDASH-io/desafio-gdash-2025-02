# Build stage
FROM node:22-alpine AS builder

WORKDIR /app

# Copy package files from frontend directory
COPY frontend/package*.json ./

# Install dependencies with custom cache location
RUN npm ci --cache /tmp/npm-cache --prefer-offline --no-audit

# Copy source code from frontend directory
COPY frontend/ .

# Accept VITE_API_URL as build argument
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL

# Build the application
RUN npm run build

# Production stage
FROM node:22-alpine

WORKDIR /app

# Install serve globally
RUN npm install -g serve

# Copy built files from builder
COPY --from=builder /app/dist ./dist

# Expose port (Railway will set PORT env var)
EXPOSE 3000

# Start the application using PORT env var (defaults to 3000 if not set)
CMD sh -c "serve -s dist -p ${PORT:-3000}"
