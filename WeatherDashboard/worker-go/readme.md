# Worker Go – WeatherDashboard (`worker-go`)

Serviço em **Go** responsável por:

- Consumir mensagens de clima da fila **RabbitMQ** (publicadas pelo `collector-py`);
- Validar e transformar o payload recebido;
- Autenticar na **API NestJS** com JWT;
- Enviar cada mensagem para o endpoint `/api/weather` da API.

Fluxo:

1. Conecta ao RabbitMQ e garante a fila configurada.
2. Faz login na API (`/api/auth/login`).
3. Consome mensagens da fila.
4. Para cada mensagem:
   - Faz parse do JSON;
   - Converte para o DTO esperado pela API;
   - Chama `POST /api/weather`;
   - Faz `ack` da mensagem em caso de sucesso, ou `nack` em caso de falha (sem requeue).

Implementação principal em [`worker-go/main.go`](worker-go/main.go).

---

## 1. Configuração de ambiente

### 1.1. Arquivo `.env`

Na pasta [`worker-go`](worker-go):

Crie um `.env` baseado em [`worker-go/.env.example`](worker-go/.env.example). Exemplo:

```env
RABBITMQ_URL=amqp://guest:guest@rabbitmq:5672/
QUEUE_NAME=weather-data

API_BASE_URL=http://api:3000
API_WEATHER_PATH=/api/weather
API_LOGIN_PATH=/api/auth/login

API_LOGIN=worker@example.com
API_PASSWORD=workerpass
```

**Variáveis principais:**

- `RABBITMQ_URL` – URL de conexão com o RabbitMQ.
- `QUEUE_NAME` – Nome da fila que será consumida (deve bater com o `collector-py`).
- `API_BASE_URL` – Base da API NestJS (no Docker: `http://api:3000`; local: `http://localhost:3000`).
- `API_WEATHER_PATH` – Caminho do endpoint de clima (`/api/weather`).
- `API_LOGIN_PATH` – Caminho do endpoint de login (`/api/auth/login`).
- `API_LOGIN` / `API_PASSWORD` – Credenciais usadas pelo worker para autenticar na API.

> Dica: crie um usuário específico para o worker ou use o admin inicial (ver README da API).

---

## 2. Como rodar o worker Go localmente (sem Docker)

### 2.1. Pré-requisitos

- Go
- RabbitMQ acessível
- API NestJS rodando e acessível

### 2.2. Configurar `.env`

Na pasta [`worker-go`](worker-go):

1. Crie o `.env` com base em [`.env.example`](worker-go/.env.example).
2. Ajuste `RABBITMQ_URL`, `QUEUE_NAME`, `API_BASE_URL`, `API_LOGIN`, `API_PASSWORD`.

### 2.3. Rodar diretamente

```sh
cd worker-go
go run main.go
```

### 2.4. Compilar e rodar o binário

```sh
cd worker-go
go build -o worker .
./worker
```

O worker irá:

- Efetuar login na API (`POST /api/auth/login`);
- Conectar ao RabbitMQ;
- Abrir um consumer na fila (`QUEUE_NAME`);
- Processar mensagens continuamente.

Logs típicos:

- Conexão e declaração de fila;
- Mensagens recebidas (`received message: ...`);
- Tentativas de POST na API;
- `ack` / `nack` das mensagens.

---

## 3. Como rodar via Docker / Docker Compose

O serviço já está integrado ao [`docker-compose.yml`](../docker-compose.yml) na raiz do projeto.

Na pasta raiz [`WeatherDashboard`](../):

1. Garanta que [`worker-go/.env`](worker-go/.env) está configurado.
2. Suba o ambiente:

```sh
docker compose up -d --build worker
# ou tudo:
# docker compose up -d --build
```

O container:

- Usa o [`worker-go/Dockerfile`](worker-go/Dockerfile) para buildar o binário `worker`;
- Lê variáveis de ambiente do arquivo `.env` mapeado pelo compose;
- Conecta no RabbitMQ (`rabbitmq` service) e na API (`api` service) definidos no compose.

---

## 4. Estrutura do projeto

Arquivos principais em [`worker-go`](worker-go):

- [`main.go`](worker-go/main.go) – código principal do worker.
- [`go.mod`](worker-go/go.mod) – definição do módulo e dependências.
- [`Dockerfile`](worker-go/Dockerfile) – build para container.
- [`.env.example`](worker-go/.env.example) – exemplo de configuração de ambiente.

---

## 5. `main.go` – visão geral

### 5.1. Estrutura da mensagem vinda da fila

```go
type WeatherMessage struct {
    Location        string  `json:"location"`
    Timestamp       string  `json:"timestamp"`
    Temperature     float64 `json:"temperature"`
    Humidity        float64 `json:"humidity"`
    WindSpeed       float64 `json:"wind_speed"`
    Clouds          float64 `json:"clouds"`
    RainProbability float64 `json:"rain_probability"`
    RainAmount      float64 `json:"rain_amount"`
}
```

Compatível com o JSON enviado pelo coletor Python.

### 5.2. DTO enviado para a API

```go
type CreateWeatherDTO struct {
    Temperature     float64  `json:"temperature"`
    Humidity        float64  `json:"humidity"`
    Date            string   `json:"date"`
    Location        string   `json:"location"`
    Rain            float64  `json:"rain"`
    RainProbability *float64 `json:"rainProbability,omitempty"`
    WindSpeed       *float64 `json:"windSpeed,omitempty"`
    Clouds          *float64 `json:"clouds,omitempty"`
}
```

Conversão:

```go
func toCreateWeatherDTO(msg WeatherMessage) CreateWeatherDTO {
    dto := CreateWeatherDTO{
        Temperature: msg.Temperature,
        Humidity:    msg.Humidity,
        Date:        msg.Timestamp,
        Location:    msg.Location,
        Rain:        msg.RainAmount,
    }
    dto.RainProbability = &msg.RainProbability
    dto.WindSpeed = &msg.WindSpeed
    dto.Clouds = &msg.Clouds
    return dto
}
```

---

## 6. Configuração e autenticação

### 6.1. Carregando config

```go
type Config struct {
    RabbitMQURL   string
    QueueName     string
    APIBaseURL    string
    APIWeatherURL string
    APILoginURL   string
    APIEmail      string
    APIPassword   string
}

func loadConfig() Config {
    base := getEnv("API_BASE_URL", "http://api:3000")
    return Config{
        RabbitMQURL:   getEnv("RABBITMQ_URL", "amqp://guest:guest@rabbitmq:5672/"),
        QueueName:     getEnv("QUEUE_NAME", "weather-data"),
        APIBaseURL:    base,
        APIWeatherURL: base + getEnv("API_WEATHER_PATH", "/api/weather"),
        APILoginURL:   base + getEnv("API_LOGIN_PATH", "/api/auth/login"),
        APIEmail:      getEnv("API_LOGIN", "worker@example.com"),
        APIPassword:   getEnv("API_PASSWORD", "workerpass"),
    }
}
```

### 6.2. Cliente de autenticação

```go
type AuthClient struct {
    cfg        Config
    httpClient *http.Client
    token      string
}

func NewAuthClient(cfg Config) *AuthClient { /* ... */ }

func (a *AuthClient) Login(ctx context.Context) error { /* ... */ }
```

- Envia um `POST` para `APILoginURL` com `email` e `password`.
- Lê o `access_token` da resposta e armazena em `a.token`.
- `postToAPI` usa esse token no header `Authorization: Bearer <token>`.

---

## 7. Consumo da fila e processamento

### 7.1. Loop principal

- Faz login inicial na API.
- Conecta no RabbitMQ (`amqp.Dial`).
- Declara a fila (`QueueDeclare`).
- Cria um consumer:

```go
msgs, err := ch.Consume(
    cfg.QueueName,
    "",
    false, // autoAck = false (ack manual)
    false,
    false,
    false,
    nil,
)
```

- Inicia uma goroutine que itera em `msgs` e chama `handleDelivery` para cada mensagem.

### 7.2. Tratamento de cada mensagem

```go
func handleDelivery(ctx context.Context, d amqp.Delivery, auth *AuthClient, cfg Config) {
    var msg WeatherMessage
    if err := json.Unmarshal(d.Body, &msg); err != nil {
        // log e Nack sem requeue
        d.Nack(false, false)
        return
    }

    dto := toCreateWeatherDTO(msg)

    maxRetries := 3
    for attempt := 1; attempt <= maxRetries; attempt++ {
        err := postToAPI(ctx, auth, cfg.APIWeatherURL, dto)
        if err == nil {
            d.Ack(false)
            return
        }

        // Se 401, tenta relogar e repetir
        // Senão, faz backoff simples e tenta de novo
    }

    // Se todas as tentativas falharem:
    d.Nack(false, false)
}
```

---

## 8. Integração com o coletor Python e a API

- O **collector Python** (`collector-py`) envia mensagens JSON com dados de clima para a fila `QUEUE_NAME`.
- O **worker Go** (`worker-go`) consome essa fila e chama a **API NestJS**:
  - `POST /api/weather` com o corpo no formato `CreateWeatherDTO`.
- A API persiste os dados no MongoDB, permitindo visualização e análise no **frontend React**.

---

## 9. Dicas e troubleshooting

- **Worker não conecta no RabbitMQ**:
  - Verifique `RABBITMQ_URL` e se o container/serviço `rabbitmq` está em execução.
- **Mensagens não são consumidas**:
  - Confira se `QUEUE_NAME` é o mesmo usado no `.env` do `collector-py`.
  - Veja no dashboard do RabbitMQ (`http://localhost:15672/`) se há mensagens pendentes.
- **Erro de autenticação na API**:
  - Verifique `API_LOGIN` e `API_PASSWORD`.
  - Confirme que o usuário existe na API (`/api/users` ou via admin padrão).
- **HTTP 4xx/5xx ao postar na API**:
  - Veja logs da API NestJS.
  - Confirme se o endpoint `/api/weather` está acessível e se aceita o payload enviado.

Para detalhes de como os dados são coletados e exibidos:

- [`collector-py/readme.md`](../collector-py/readme.md)
- [`api-nest/README.md`](../api-nest/README.md)
- [`frontend-react/README.md`](../frontend-react/README.md)