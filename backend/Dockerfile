FROM node:20.19.0-alpine

WORKDIR /app

RUN apk add --no-cache netcat-openbsd

COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

COPY . .

RUN npx prisma generate

EXPOSE 3000

CMD ["yarn", "start:prod"]
# Usa Node 20.19 (LTS) compatível com seu ambiente
# FROM node:20.19.0-alpine

# # Diretório da aplicação
# WORKDIR /app

# # Copia apenas arquivos essenciais primeiro (cache mais eficiente)
# COPY package.json yarn.lock ./

# # Instala dependências
# RUN yarn install --frozen-lockfile

# # Copia todo o código
# COPY . .

# # Gera o cliente Prisma
# RUN npx prisma generate

# # Porta da aplicação
# EXPOSE 3000

# # Comando padrão (prod)
# CMD ["yarn", "start:prod"]