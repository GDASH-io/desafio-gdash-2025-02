# GDash Frontend

Dashboard de Clima construído com React + Vite, estilizado com Tailwind CSS e utilizando componentes do shadcn/ui.

## 🚀 Tecnologias

- **React 18** - Biblioteca JavaScript para construção de interfaces
- **Vite** - Build tool e dev server
- **TypeScript** - Superset do JavaScript com tipagem estática
- **Tailwind CSS** - Framework CSS utility-first
- **shadcn/ui** - Componentes UI reutilizáveis
- **React Router** - Roteamento para React
- **Axios** - Cliente HTTP
- **Recharts** - Biblioteca de gráficos para React
- **date-fns** - Biblioteca para manipulação de datas
- **Lucide React** - Ícones

## 📦 Instalação

```bash
# Instalar dependências
npm install
# ou
yarn install
```

## 🏃 Executar em Desenvolvimento

```bash
npm run dev
# ou
yarn dev
```

A aplicação estará disponível em `http://localhost:5173`

## 🏗️ Build para Produção

```bash
npm run build
# ou
yarn build
```

Os arquivos de produção estarão na pasta `dist/`.

## 📁 Estrutura do Projeto

```
frontend/
├── src/
│   ├── components/          # Componentes reutilizáveis
│   │   ├── ui/             # Componentes do shadcn/ui
│   │   ├── WeatherCard.tsx
│   │   ├── WeatherChart.tsx
│   │   ├── WeatherTable.tsx
│   │   └── InsightsCard.tsx
│   ├── pages/              # Páginas da aplicação
│   │   ├── Login.tsx
│   │   └── Dashboard.tsx
│   ├── services/           # Serviços de API
│   │   ├── auth.service.ts
│   │   └── weather.service.ts
│   ├── lib/                # Utilitários
│   │   ├── api.ts
│   │   └── utils.ts
│   ├── App.tsx             # Componente principal
│   ├── main.tsx            # Entry point
│   └── index.css           # Estilos globais
├── public/                 # Arquivos estáticos
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

## 🔑 Funcionalidades

### Dashboard de Clima

- **Cards principais** exibindo:
  - Temperatura atual
  - Umidade atual
  - Velocidade do vento
  - Condição climática

- **Gráficos interativos**:
  - Temperatura ao longo do tempo
  - Probabilidade de chuva ao longo do tempo

- **Tabela de registros** com:
  - Data/hora
  - Local
  - Condição
  - Temperatura
  - Umidade
  - Velocidade do vento
  - Chuva

- **Insights de IA**:
  - Resumo das condições climáticas
  - Alertas importantes
  - Recomendações
  - Tendências

- **Exportação de dados**:
  - Exportar para CSV
  - Exportar para XLSX

### Autenticação

- Sistema de login com JWT
- Proteção de rotas
- Logout

## 🔌 Integração com Backend

O frontend está configurado para se comunicar com o backend NestJS na porta 3000. O proxy está configurado no `vite.config.ts` para redirecionar requisições `/api` para `http://localhost:3000/api`.

## 📝 Variáveis de Ambiente

Caso precise configurar variáveis de ambiente, crie um arquivo `.env` na raiz do projeto:

```env
VITE_API_URL=http://localhost:3000/api
```

## 🎨 Personalização

Os temas e cores podem ser personalizados no arquivo `src/index.css` através das variáveis CSS customizadas.

