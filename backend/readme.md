# API (NestJS + MongoDB)

A API em **NestJS** é o núcleo do sistema, responsável por:

- [ ] Receber e armazenar os dados de clima;  
- [ ] Expor endpoints para consumo pelo frontend;  
- [ ] Orquestrar ou acionar a camada de IA;  
- [ ] Gerenciar usuários.

> 💡 O importante é que o sistema seja capaz de **usar os dados históricos de clima** para produzir informações mais ricas, não apenas listar valores crus.

### a) Dados de clima

Responsabilidades:

- [ ] Recebe registros vindos do worker Go;  
- [ ] Armazena em uma coleção no MongoDB (`weather_logs`);  
- [ ] Endpoints:
  - [ ] `GET  /api/weather/logs` — lista registros climáticos;
  - [ ] `GET  /api/weather/export.csv` — exporta CSV;
  - [ ] `GET  /api/weather/export.xlsx` — exporta XLSX;
  - [ ] `GET  /api/weather/insights` — retorna insights de IA.
  - [ ] `POST /api/weather/insights` — gera insights de IA.

Os **insights de IA** são:

- [ ] Gerados automaticamente quando novos dados são inseridos;  
- [ ] Calculados sob demanda (quando o frontend solicitar);  
- [ ] Atualizados de forma agendada.

> 💡 O sistema é capaz de **usar os dados históricos de clima** para produzir informações mais ricas, não apenas listar valores crus.

---

### b) Usuários

- [ ] **CRUD completo de usuários** (ex.: `/api/users`);  
- [ ] autenticação (JWT ou similar);  
- [ ] **usuário padrão** automaticamente na inicialização (ex.: `seunovodev@sim.com / senhafortissima` — valores podem ser configuráveis via `.env`).

---

### c) Integração com API pública (opcional)

Funcionalidade que consume uma **API pública com paginação**:

- [ ] [PokéAPI](https://pokeapi.co/) — listagem de Pokémons + detalhe de um Pokémon;  
- [ ] [SWAPI](https://swapi.dev/) — listagem de personagens, planetas ou naves + detalhe.

Funcionalidades:

- [ ] Endpoint no backend que consome a API externa — o frontend não chama a API pública diretamente;  
- [ ] Paginação simples;  
- [ ] Endpoint de detalhe de um item (ex.: Pokémon, personagem, planeta).

Clima vem do producer que ira consumi-las:
    - [Open-Meteo](https://open-meteo.com/)
    - [OpenWeather](https://openweathermap.org/)