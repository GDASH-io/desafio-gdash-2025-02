# 🌤️ GDASH — Weather Data Pipeline & Dashboard

Pipeline completo de coleta, processamento, armazenamento e visualização de dados climáticos em uma arquitetura distribuída usando **Python**, **RabbitMQ**, **Go**, **NestJS**, **MongoDB** e **React**.

Este projeto foi desenvolvido como resposta ao desafio técnico GDASH (2025).

## 📚 1. Arquitetura Geral

### Descrição dos serviços

| Serviço            | Função                                         |
| ------------------ | ---------------------------------------------- |
| **Python**         | Coleta climática periódica e envio para a fila |
| **RabbitMQ**       | Fila com mensagens persistentes                |
| **Go Worker**      | Consumo da fila e envio para API               |
| **NestJS**         | Armazenamento, exportação e insights           |
| **MongoDB**        | Banco de dados                                 |
| **Frontend React** | Dashboard, gráficos, usuários e exportações    |
| **Docker Compose** | Orquestração de todos os serviços              |

## ⚙️ 2. Tecnologias Utilizadas

### Backend e Processamento

- Python
- Go
- NestJS (Node.js)
- RabbitMQ
- MongoDB

### Frontend

- React + Vite + TypeScript
- TailwindCSS
- shadcn/ui
- Recharts

## 🔌 3. Fluxo de Dados

1. Python coleta dados climáticos de API externa
2. Publica mensagens no RabbitMQ
3. Go Worker consome e processa
4. Envia para a API NestJS
5. API salva no MongoDB
6. Frontend exibe dados em gráficos, tabelas e cards
7. Exportações CSV disponível
8. CRUD de usuários + login JWT
9. Insights inteligentes vindos de IA ou lógica automatizada

## 🐍 4. Serviço Python — Coleta de Dados

- Requisições periódicas para API de clima
- Normalização dos dados
- Envio para RabbitMQ com persistência
- Logs simples
- Container Docker independente

## 🐹 5. Go Worker — Processamento

- Consumo da fila RabbitMQ
- ack/nack
- Tratamento básico de erros
- Envio para API NestJS
- Reconexão automática
- Logs de processamento

## 🟦 6. API NestJS — Backend

### Funcionalidades

- Receber dados meteorológicos
- Salvar no MongoDB
- Listagem simples
- Exportações CSV
- CRUD completo de usuários
- Autenticação com JWT
- Geração de Insight Inteligente

### Principais rotas

**Clima**
POST http://localhost:3000/api/v1/weather/
GET http://localhost:3000/api/v1/weather/logs
GET http://localhost:3000/api/v1/weather/logs/export
GET http://localhost:3000/api/v1/weather/insights
Obs: Todos requerem Autorization Bearer token

**Autenticação**
POST http://localhost:3000/api/v1/auth/login
POST http://localhost:3000/api/v1/auth/register

**Usuários**
GET http://localhost:3000/api/v1/user
PUT http://localhost:3000/api/v1/users/:id
DELETE http://localhost:3000/api/v1/users/:id
GET http://localhost:3000/api/v1/user/profile (Para pegar dados do user)
Obs: Todos requerem Autorization Bearer token

## 🧠 7. Insights Climáticos

http://localhost:3000/api/v1/insights
Obs: Todos requerem Autorization Bearer token

Insight gerado a partir de:

- Regras simples (tendências e riscos)
  ou
- Serviço externo de IA (Gemini)

O endpoint retorna algo como:

```json
{
  "statusCode": 200,
  "message": "Insight gerado com sucesso!",
  "data": "..."
}
```

## 🖥️ **8. Frontend React — Dashboard**

### **Telas**

- **Login**: Tela para autenticação de usuários.
- **Register**: Tela para cadastro de usuários.
- **Dashboard**: Tela principal com gráficos e indicadores sobre o clima.
- **Cards com Indicadores**: Exibição de informações de resumo como temperatura média, umidade, etc.
- **Gráficos**: Usando a biblioteca **Recharts** para visualização gráfica de dados.
- **Insight Inteligente**: Exibição dos insights gerados pela API.
- **Botões de Exportação**: Permite ao usuário exportar os dados para CSV ou XLSX.

### **Funcionalidades**

- **Usuários:**

  - **Listar**: Listagem de todos os usuários registrados.
  - **Criar**: Formulário para criação de novos usuários.
  - **Editar**: Modificar dados do prefil logado.
  - **Deletar**: Exclusão de usuários.

- **Tecnologias:**
  - **React** + **Vite**: Framework e bundler de build rápidos para o frontend.
  - **TailwindCSS**: Framework CSS para estilização rápida e responsiva.
  - **shadcn/ui**: Biblioteca de componentes UI para melhorar a usabilidade.
  - **Recharts**: Biblioteca para criação de gráficos interativos.
  - **Context API**: Para gerenciamento de estado global, especialmente para autenticação de usuários.

## 🐳 **9. Execução com Docker Compose**

### **Pré-requisitos**

Antes de rodar o projeto, você precisa ter o Docker e Docker Compose instalados em sua máquina.

- **Docker**: [Instalação do Docker](https://docs.docker.com/get-docker/)
- **Docker Compose**: [Instalação do Docker Compose](https://docs.docker.com/compose/install/)

### **Como rodar**

Para iniciar todos os serviços com Docker Compose, execute o seguinte comando na raiz do projeto:

```bash
docker compose up --build

```

## 🔐 **10. Usuário Padrão**

Ao executar o sistema, você pode usar um usuário padrão para realizar testes e interagir com o sistema.

- **Email**: `admin@example.com`
- **Senha**: `123456`

Esses dados são predefinidos e podem ser usados para acessar o dashboard, visualizar gráficos e exportar dados. Além disso, o login é gerenciado via JWT, o que garante segurança nas requisições.

## 📹 **11. Vídeo de Demonstração**

Um vídeo de demonstração pode ser útil para mostrar como o sistema funciona na prática. O vídeo deve cobrir a arquitetura, o fluxo de dados, as funcionalidades do dashboard e os insights gerados.

**Link do vídeo (YouTube)**:  
➡️ https://youtu.be/JcWJu5znjyY

O vídeo de demonstração cobrirá os seguintes tópicos:

- **Arquitetura**: Apresentação da arquitetura geral do sistema.
- **Pipeline**: Como os dados climáticos são coletados, processados e armazenados.
- **Dashboard**: Visualização do dashboard, com gráficos, tabelas e exportações.
- **Insights Inteligentes**: Como os insights climáticos são gerados e exibidos.
- **CRUD de Usuários**: Demonstração de como gerenciar usuários com autenticação JWT.
- **Exportações**: Como exportar os dados para formatos CSV.

## 🗂️ **12. Estrutura de Diretórios**

A estrutura do projeto está organizada da seguinte maneira:

```bash
/
├── python-service/        # Serviço de coleta de dados climáticos (Python)
├── go-worker/             # Worker que processa os dados (Go)
├── api/                   # Backend (NestJS)
├── frontend/              # Dashboard em React
├── .env                   # Variáveis de ambiente
├── .env.example
└── docker-compose.yml     # Arquivo de orquestração de containers com Docker Compose
```

## Descrição das Pastas

python-service: Contém o código para o serviço Python que coleta os dados climáticos de uma API externa.

go-worker: Contém o código do worker em Go, que consome dados da fila RabbitMQ, processa-os e envia para a API.

api: Contém o código da API em NestJS que recebe, armazena os dados no MongoDB e gera insights baseados nas informações climáticas.

frontend: Contém o código do dashboard em React, que exibe os dados coletados de forma interativa.

docker-compose.yml: Arquivo de configuração do Docker Compose para orquestrar os containers do projeto.

## 📝 13. Checklist do Desafio

- Aqui está um checklist para garantir que todas as etapas do desafio foram cumpridas corretamente:

- Python coleta clima: O serviço Python coleta dados climáticos de uma API externa.

- Publica no RabbitMQ: Os dados coletados são enviados para a fila RabbitMQ.

- Go Worker consumindo: O Go Worker consome os dados da fila RabbitMQ e os processa.

- API NestJS recebendo e salvando: A API NestJS recebe os dados processados pelo Go Worker e os salva no MongoDB.

- MongoDB conectado: O banco de dados MongoDB está corretamente configurado e armazenando os dados.

- Dashboard React: O frontend React exibe os dados climáticos no formato de gráficos, tabelas e cards.

- Exportação CSV: O sistema permite exportar os dados climáticos para o formato CSV.

- CRUD de usuários + JWT: O sistema oferece funcionalidades completas de gerenciamento de usuários com autenticação JWT.

- Insight inteligente: A API é capaz de gerar insights sobre os dados climáticos, usando regras simples ou IA.

- Docker Compose rodando tudo: Todos os serviços são orquestrados e executados corretamente via Docker Compose.
