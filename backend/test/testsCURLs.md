# ✅ **1) Testar autenticação (login)**

Obtém o JWT para chamar os endpoints protegidos.

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "seunovodev@sim.com",
    "password": "senhafortissima"
  }'
```

**Resposta esperada:**

```json
{ "access_token": "..." }
```

Salve o token para os próximos testes.

---

# ✅ **2) Criar usuário (CRUD Users)**

## 2.1 Criar um usuário

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "novo@dev.com",
    "password": "123456"
  }'
```

## 2.2 Listar usuários

```bash
curl -X GET http://localhost:3000/api/users \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

## 2.3 Buscar 1 usuário

```bash
curl -X GET http://localhost:3000/api/users/ID_DO_USUARIO \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

## 2.4 Atualizar usuário

```bash
curl -X PATCH http://localhost:3000/api/users/ID_DO_USUARIO \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -H "Content-Type: application/json" \
  -d '{"password": "nova_senha"}'
```

## 2.5 Deletar usuário

```bash
curl -X DELETE http://localhost:3000/api/users/ID_DO_USUARIO \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

---

# ✅ **3) Enviar logs do Worker Go para o backend**

Se **NÃO houver WORKER_SECRET no .env**, basta:

```bash
curl -X POST http://localhost:3000/api/weather/logs \
  -H "Content-Type: application/json" \
  -d '{
    "stationId": "WORKER-TEST-001",
    "temperature": 22.5,
    "humidity": 70
  }'
```

Se **houver WORKER_SECRET configurado**, adicione o header:

```bash
curl -X POST http://localhost:3000/api/weather/logs \
  -H "x-worker-secret: SEU_WORKER_SECRET" \
  -H "Content-Type: application/json" \
  -d '{
    "stationId": "WORKER-TEST-001",
    "temperature": 22.5,
    "humidity": 70
  }'
```

---

# ✅ **4) Listar logs climáticos**

```bash
curl -X GET http://localhost:3000/api/weather/logs \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

---

# ✅ **5) Exportar CSV**

Download direto para arquivo:

```bash
curl -o weather_logs.csv \
  -X GET http://localhost:3000/api/weather/export.csv \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

---

# ✅ **6) Exportar XLSX**

```bash
curl -o weather_logs.xlsx \
  -X GET http://localhost:3000/api/weather/export.xlsx \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

---

# ⚡ EXTRA — Enviar muitos logs rapidamente (stress test)

```bash
for i in {1..20}; do
curl -X POST http://localhost:3000/api/weather/logs \
  -H "Content-Type: application/json" \
  -d "{
    \"stationId\": \"STRESS-TEST\",\"
    \"temperature\": $((20 + i)),
    \"humidity\": $((50 + i))
  }"
echo ""
done
```
