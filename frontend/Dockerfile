# FROM node:20.19.5 AS builder

# WORKDIR /app

# COPY package.json yarn.lock ./
# RUN yarn install --frozen-lockfile

# COPY . .

# RUN yarn build

# # ==========================
# # 2) Servir com Nginx
# # ==========================
# FROM nginx:stable-alpine

# # Remover arquivos padrão
# RUN rm -rf /usr/share/nginx/html/*

# # Copiar build do Vite
# COPY --from=builder /app/dist /usr/share/nginx/html

# # Copiar configuração personalizada
# COPY nginx.conf /etc/nginx/conf.d/default.conf

# EXPOSE 80

# CMD ["nginx", "-g", "daemon off;"]

FROM node:20 AS build
WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install
COPY . .
RUN yarn build

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
