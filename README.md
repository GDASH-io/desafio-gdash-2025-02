**Título do PR:** `[Desafio GDASH 2025/02] - Eliezer Lobaton`

**Descrição:**

Olá, equipe da GDASH!

Este Pull Request contém a minha solução completa para o **Desafio Técnico GDASH 2025/02**. A aplicação foi desenvolvida com foco em integração de sistemas, escalabilidade e uso de dados reais, orquestrando múltiplos serviços (Python, Go, NestJS e React) via Docker Compose.

Abaixo estão os detalhes da entrega, links importantes e o checklist de requisitos cumpridos.

---

### 🔗 Links Importantes

*   **📺 Vídeo Explicativo (YouTube):** [Assistir Demonstração e Explicação da Arquitetura](https://youtu.be/6filz49UQdE)
*   **💻 Repositório:** [GitHub - gdash-weather-challenge](https://github.com/eliezerlobaton/gdash-weather-challenge.git)
*   **🚀 Deploy (Frontend):** [Acessar Aplicação ao Vivo](https://gdash-frontend.onrender.com/)

---

### 🛠️ Arquitetura da Solução

A solução segue o fluxo de dados proposto, garantindo a integridade e o processamento assíncrono das informações climáticas:

1.  **Coleta (Python):** Script que busca dados meteorológicos da API Open-Meteo e os envia para a fila.
2.  **Fila & Processamento (Go + RabbitMQ/Redis):** Worker em Go que consome a fila, processa os dados e garante a entrega segura para a API.
3.  **Backend (NestJS + MongoDB):** API robusta que armazena históricos, gerencia usuários (autenticação JWT) e provê endpoints para o frontend.
4.  **Frontend (React + Vite + Tailwind + shadcn/ui):** Dashboard interativo para visualização de dados em tempo real e insights.
5.  **Infraestrutura:** Todo o ambiente é orquestrado via **Docker Compose** para facilitar a execução local.

---

### ✅ Checklist de Entrega

Conforme solicitado no desafio, confirmo a implementação dos seguintes itens:

- [x] **Python:** Coleta de dados de clima e envio para fila.
- [x] **Go Worker:** Consumo da fila e envio seguro para a API NestJS.
- [x] **API NestJS:**
    - [x] Armazenamento de logs em MongoDB.
    - [x] Endpoints de listagem e exportação (CSV/XLSX).
    - [x] CRUD de usuários com Autenticação (JWT).
    - [x] Integração opcional (API Pública).
- [x] **Frontend:**
    - [x] Dashboard com dados reais e gráficos.
    - [x] Login e gerenciamento de usuários.
    - [x] Design responsivo com shadcn/ui.
- [x] **Geral:**
    - [x] `docker-compose.yml` funcional para todos os serviços.
    - [x] Código 100% em TypeScript (Front e Back).
    - [x] README completo com instruções de execução.
    - [x] Vídeo explicativo de até 5 min.

---

### 📝 Instruções Rápidas

Para rodar o projeto localmente, certifique-se de ter o Docker instalado e execute:

```bash
docker-compose up --build
```

*As credenciais do usuário padrão e detalhes das variáveis de ambiente estão documentados no `README.md` na raiz do projeto.*

---

Agradeço a oportunidade de participar deste processo seletivo. Fico à disposição para qualquer dúvida ou feedback sobre o código!

Atenciosamente,
**Eliezer Lobaton**
