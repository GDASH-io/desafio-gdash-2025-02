# INFRA

# Estrutura de diretórios

```shell
infra/
│── docker-compose.yml
│── README.md
│── .env.example
│── nginx/
│    └── nginx.conf   (se usar no futuro)
│── data/
│    ├── mongo/       (montado em volume local opcional)
│    └── rabbitmq/
backend/
frontend/
producer/
worker/
.env  (copiado a partir do .env.example)
```

---

# Testar cada serviço

```bash
docker compose up -d
```

## 🔎 **RabbitMQ**

* Abrir: [http://localhost:15672](http://localhost:15672)
* Login: guest / guest
* Ver se o painel carrega.

## 🔎 **MongoDB**

* Testar shell:

```bash
docker exec -it enock-mongo mongosh
db.adminCommand("ping")
```

## 🔎 **API NestJS**

* Testar:

```bash
curl http://localhost:3000/
```

## 🔎 **Frontend**

* Abrir no navegador:

[http://localhost:5173](http://localhost:5173)

## 🔎 **Producer**

* Log deve mostrar envio periódico:

```bash
docker logs -f enock-producer
```

## 🔎 **Worker**

* Log deve mostrar consumo de filas:

```bash
docker logs -f enock-worker
```

---
