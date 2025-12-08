FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# Para desenvolvimento, vamos usar nodemon
# Para produção, descomente as linhas abaixo e comente o CMD atual
# RUN npm run build
# EXPOSE 3000
# CMD ["npm", "run", "start:prod"]

EXPOSE 3000

CMD ["npm", "run", "start:dev"]
