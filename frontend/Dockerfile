FROM node:20-alpine AS build
WORKDIR /app
COPY package.json ./
RUN npm ci || npm install
COPY index.html ./
COPY tailwind.config.js postcss.config.js ./
COPY src ./src
RUN npm run build

FROM node:20-alpine
WORKDIR /app
ENV VITE_API_URL=http://localhost:3000/api
COPY --from=build /app/dist ./dist
EXPOSE 5173
CMD ["npx", "vite", "preview", "--host", "0.0.0.0", "--port", "5173"]

