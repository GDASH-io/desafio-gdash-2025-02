# Desafio GDASH 2025/02 - Dashboard Climático com IA

Sistema full-stack que coleta dados climáticos em tempo real, processa através de uma fila de mensagens e gera insights utilizando IA.

---

## 🚀 Como executar

1. Renomeie o arquivo `.env.example` para `.env` na raiz do projeto
2. Execute o comando:

```powershell
docker compose up --build
```

3. Acesse:
   - **Frontend:** http://localhost:5173
   - **Backend API:** http://localhost:3000
   - **Login padrão:** admin@example.com / 123456

---

## 🛠️ Stack utilizada

### Frontend
- React + Vite
- TypeScript
- Tailwind CSS
- shadcn/ui
- Recharts
- Axios

### Backend
- NestJS (TypeScript)
- MongoDB (Mongoose)
- Redis (fila de mensagens)
- Google Gemini AI
- JWT Authentication
- ExcelJS (exportação)

### Worker & Collector
- **Worker:** Go (consumidor da fila Redis)
- **Collector:** Python (coleta dados do Open-Meteo)

### Infraestrutura
- Docker & Docker Compose
- MongoDB
- Redis

---

## 📹 Vídeo de apresentação

**Link:** https://youtu.be/pMoq0Jql7Zk

---

## 📦 Estrutura do projeto

```
├── backend/          # API NestJS
├── frontend/         # React + Vite
├── worker/           # Worker Go (fila)
├── collector/        # Collector Python (clima)
└── docker-compose.yml
```

---

## 🎯 Funcionalidades

-  Coleta automática de dados climáticos (Open-Meteo)
-  Processamento via fila Redis
-  Dashboard com gráficos e métricas
-  Insights de IA (Google Gemini)
-  Autenticação JWT
-  CRUD de usuários
-  Exportação CSV/XLSX
-  Integração com PokéAPI (página Explorer)

---

Desenvolvido por **Abraão Alves Ribeiro** para o processo seletivo GDASH 2025/02.
