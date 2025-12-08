FROM node:20-alpine AS build
WORKDIR /app

# Copia package.json e lockfile
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install

# Copia todo o código
COPY . .

# Build do NestJS
RUN pnpm run build

# Runtime
EXPOSE 3000
CMD ["node", "dist/main.js"]
