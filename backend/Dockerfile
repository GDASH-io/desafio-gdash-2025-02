FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json tsconfig.json tsconfig.build.json ./
RUN npm ci || npm install
COPY src ./src
RUN npm run build

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/dist ./dist
EXPOSE 3000
CMD ["node", "dist/main.js"]

