# GDASH 2025/02 - Full Stack Weather Challenge

An event-driven full-stack application integrating multiple programming languages (Python, Go, TypeScript) and services for real-time weather monitoring, asynchronous streaming, and AI-driven insights generation.

## 📸 Dashboard
![](./imgs/example.png)

## 📹 Video Demo

> **[Click here to watch the architecture and live demo video](https://youtu.be/TlMmacwQlFg)**

---

## 🏛️ System Architecture

The system was designed following a distributed microservices and asynchronous processing architecture:

```mermaid
graph LR
    A[Python Producer]
    B(RabbitMQ)
    C[Go Worker]
    D[NestJS API]
    E[(MongoDB)]
    F[AI Module]
    G[Frontend React]

    A -->|Fetches & Emits JSON| B
    B -->|Consumes Messages| C
    C -->|"POST /logs"| D
    D -->|Persists Data| E
    D -->|Generates Insights| F
    G -->|Consumes Data| D
```

### Data Flow:

1. **Python Producer**: Periodically fetches real-time meteorological telemetry (Open-Meteo API) and publishes messages to the queue.
2. **RabbitMQ**: Acts as an asynchronous message broker, ensuring complete decoupling and high availability.
3. **Go Worker**: High-concurrency worker consuming messages from RabbitMQ, processing payloads, and streaming them to the backend API via HTTP.
4. **Backend (NestJS)**: Manages business logic, JWT authentication, user management, MongoDB persistence, and Gemini AI insight generation.
5. **Frontend (React)**: Interactive dashboard for live data visualization, metrics, and user management.

## 🚀 Tech Stack

- **Frontend**: React, Vite, TailwindCSS, shadcn/ui.
- **Backend API**: NestJS (TypeScript), Mongoose.
- **Worker**: Go (Golang).
- **Producer**: Python.
- **Database**: MongoDB.
- **Message Broker**: RabbitMQ.
- **Infrastructure**: Docker & Docker Compose.

## 📂 Project Structure

The directory structure reflects a clean separation of concerns:

- `/backend` - Core REST API built with NestJS (Modules: Auth, Users, Weather, AI-Insight).
- `/frontend` - Modern web UI (Dashboard, Login).
- `/go-worker` - High-performance RabbitMQ queue consumer in Go.
- `/python-producer` - Meteorological telemetry collection and event dispatch script.
- `docker-compose.yml` - Multi-container orchestration for the entire stack.

## ⚙️ Getting Started

### Prerequisites
- Docker and Docker Compose installed.

### Step-by-Step Setup

1. **Clone the repository:**
```bash
git clone https://github.com/WArbiol/desafio-gdash-2025-02.git
cd desafio-gdash-2025-02
git checkout walter-melhado-arbiol-forne
```

2. **Environment Variables Configuration:**  
Duplicate the example environment file and rename it to `.env`:
```bash
cp .env.example .env
```

3. **Configure Google Gemini API Key:**
- Go to [Google AI Studio](https://aistudio.google.com/)
- Sign in with your Google account.
- Click on "**Get API key**" / "**Create API Key**".
- Select your project (or create a new one).
- Copy the key and set it in `.env` under **GEMINI_API_KEY**.

4. **Run the Application:**  
Execute the command below from the project root to build and launch all containers:
```bash
docker-compose up --build
```

5. **Access the Services:**
- **Frontend (Dashboard)**: [http://localhost:5173](http://localhost:5173)  
  🔐 **Default Credentials**:
  - Email: `admin@example.com`
  - Password: `123456`
- **Backend (API)**: [http://localhost:3000](http://localhost:3000)
- **RabbitMQ Management Console**: [http://localhost:15672](http://localhost:15672)  
  🔐 **Default Credentials**:
  - Username: `guest`
  - Password: `guest`

## 📚 API Endpoints

### Authentication
- `POST /api/auth/login` - Authenticates user and returns JWT token.

### Weather
- `GET /api/weather/logs` - Retrieves meteorological logs (supports filter `?date=YYYY-MM-DD`).
- `GET /api/weather/insight-now` - Generates LLM analysis based on weather data (supports filter `?date=YYYY-MM-DD`).
- `GET /api/weather/export.csv` - Exports weather logs in CSV format.
- `GET /api/weather/export.xlsx` - Exports weather logs in Excel (XLSX) format.

### Users (CRUD)
- `POST /api/users` - Creates a new user.
- `GET /api/users` - Lists all registered users.
- `GET /api/users/:id` - Retrieves a user by ID.
- `PATCH /api/users/:id` - Updates user profile.
- `DELETE /api/users/:id` - Deletes a user account.

## ✅ Key Highlights & Features

- **Automated Data Ingestion**: Python script collecting real-time meteorological data.
- **Asynchronous Processing Pipeline**: Decoupled message queue via RabbitMQ.
- **High-Performance Worker**: Concurrent message consumption built with Go.
- **Modular RESTful API**: Enterprise structure with NestJS.
- **Authentication & Security**: Robust JWT-based login and route protection.
- **AI Insights**: Automated climate condition analysis powered by Google Gemini.
- **Data Export**: Streaming file generation for CSV and Excel formats.
- **Modern Dashboard UI**: Clean, responsive frontend built with TailwindCSS and shadcn/ui.

---

Developed by **Walter Melhado Arbiol Forne** → [LinkedIn](https://www.linkedin.com/in/walter-m-818656211/)