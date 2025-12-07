# API GDash - Backend NestJS

API para gerenciamento de dados climáticos com MongoDB e autenticação JWT.

## 🚀 Instalação

```bash
# Instalar dependências
npm install

# Copiar arquivo de exemplo
cp .env.example .env

# Editar .env com suas configurações
```

## ⚙️ Configuração

Edite o arquivo `.env`:

```env
MONGODB_URI=mongodb://localhost:27017/gdash
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=15m
DEFAULT_USER_EMAIL=admin@example.com
DEFAULT_USER_PASSWORD=123456
PORT=3000
FRONTEND_URL=http://localhost:5173
GEMINI_API_KEY=sua-api-key-aqui
```

### API Key do Google Gemini (Opcional)

Para habilitar insights gerados por IA:
1. Acesse [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Crie uma conta ou faça login
3. Gere uma API key gratuita
4. Adicione no `.env` como `GEMINI_API_KEY`

**Nota:** Sem a API key, o sistema usa recomendações básicas baseadas em regras.

## 🏃 Executar

```bash
# Desenvolvimento
npm run start:dev

# Produção
npm run build
npm run start:prod
```

## 📚 Endpoints

### Autenticação

- `POST /api/auth/login` - Login (retorna JWT token)

### Weather Logs

- `POST /api/weather/logs` - Criar registro (sem autenticação - para worker Go)
- `GET /api/weather/logs` - Listar registros (com paginação: `?page=1&limit=50`)
- `GET /api/weather/export.csv` - Exportar CSV
- `GET /api/weather/export.xlsx` - Exportar XLSX
- `GET /api/weather/insights` - Obter insights
- `POST /api/weather/insights` - Gerar insights

### Usuários (requer autenticação)

- `GET /api/users` - Listar todos
- `GET /api/users/:id` - Obter por ID
- `POST /api/users` - Criar
- `PATCH /api/users/:id` - Atualizar
- `DELETE /api/users/:id` - Deletar

## 🔐 Autenticação

Use o token JWT no header:

```
Authorization: Bearer <token>
```

## 👤 Usuário Padrão

Na primeira execução, um usuário padrão é criado automaticamente:
- Email: `admin@example.com` (configurável via .env)
- Senha: `123456` (configurável via .env)

