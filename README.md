# GadgetGrid Microservices

A microservices-based e-commerce backend built with Spring Boot, Spring Cloud, MySQL, RabbitMQ, and Docker Compose.

## Key Features
* **Service Discovery & API Gateway:** Centralized routing via Spring Cloud Gateway (`8085`) and dynamic service registration with Netflix Eureka (`8761`).
* **Stateless JWT Security:** User registration, login, and JWT token validation across protected endpoints.
* **Inter-Service Communication:** Synchronous REST calls using OpenFeign (Order ↔ Payment) and asynchronous event messaging via RabbitMQ.
* **Aggregated API Documentation:** Interactive Swagger / OpenAPI 3 UI hosted at the API Gateway covering all business microservices.
* **Containerized & CI-Ready:** Full multi-container setup with Docker Compose and automated build verification via GitHub Actions.

## Architecture & Services

| Service | Port | Description |
| :--- | :--- | :--- |
| **service-registry** | `8761` | Netflix Eureka Server for service discovery |
| **api-gateway** | `8085` | Spring Cloud Gateway entry point, JWT routing & aggregated Swagger UI |
| **auth-service** | `8086` | User registration, login, JWT generation, and RabbitMQ events |
| **product-catalog-service** | `8082` | Product inventory and catalog management |
| **order-service** | `8083` | Cart and order checkout processing |
| **payment-service** | `8084` | Payment processing integrated with Order Service |
| **mysql** | `3307` (container `3306`) | MySQL 8.4 database server |
| **rabbitmq** | `5672` / `15672` | Message broker and management UI |

## Tech Stack
* **Backend:** Java 21, Spring Boot, Spring Security (JWT), Spring Data JPA, Spring Cloud Gateway, Netflix Eureka, OpenFeign
* **Database & Messaging:** MySQL 8.4, RabbitMQ
* **API Documentation & Testing:** Swagger / OpenAPI 3 (`springdoc-openapi`), Postman
* **DevOps & CI:** Docker, Docker Compose, GitHub Actions, Maven

## Project Structure
```text
GadgetGrid-Microservices/
├── .github/workflows/       # GitHub Actions CI pipeline
├── api-gateway/             # Spring Cloud Gateway & aggregated Swagger UI
├── auth-service/            # Authentication, JWT & RabbitMQ producer
├── product-catalog-service/ # Product catalog & inventory
├── order-service/           # Cart & order checkout
├── payment-service/         # Payment processing
├── service-registry/        # Netflix Eureka Server
├── mysql-init/              # Database initialization scripts
├── postman/                 # Exported end-to-end Postman collection
└── docker-compose.yml       # Multi-container orchestration
```

## Prerequisites
* [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running
* Git

## Running the Project with Docker Compose

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/Saigundu21/GadgetGrid-Microservices.git](https://github.com/Saigundu21/GadgetGrid-Microservices.git)
   cd GadgetGrid-Microservices
   ```

2. **Build and start all services:**
   ```bash
   docker compose up --build -d
   ```

3. **Verify all containers are running:**
   ```bash
   docker compose ps
   ```

4. **Check service registration & dashboards:**
   * **Swagger UI (Aggregated API Docs):** `http://localhost:8085/swagger-ui.html`
   * **Eureka Dashboard:** `http://localhost:8761`
   * **RabbitMQ Management UI:** `http://localhost:15672` (default: `guest` / `guest`)

## API Documentation & Postman Collection

* **Interactive Swagger UI:** Open `http://localhost:8085/swagger-ui.html` and use the top-right **Select a definition** dropdown to switch between **Auth Service**, **Product Catalog Service**, **Order Service**, and **Payment Service**. Click **Authorize** and paste your JWT token to test protected endpoints directly in the browser.
* **Postman Collection:** A complete end-to-end collection covering registration, login, product creation, order placement, and payment processing is available at `postman/GadgetGrid.postman_collection.json`. Import it into Postman to run the full purchase lifecycle against `http://localhost:8085`.

## Quick API Smoke Test (via API Gateway)

1. **Register a user:**
   ```http
   POST http://localhost:8085/api/auth/register
   Content-Type: application/json

   {
     "username": "testuser",
     "email": "testuser@gadgetgrid.com",
     "password": "Password@123"
   }
   ```

2. **Log in to get a JWT token:**
   ```http
   POST http://localhost:8085/api/auth/login
   Content-Type: application/json

   {
     "username": "testuser",
     "password": "Password@123"
   }
   ```

3. **Call a protected endpoint:**
   ```http
   GET http://localhost:8085/api/products
   Authorization: Bearer <your-jwt-token>
   ```

## Stopping the Services
```bash
docker compose down
```
*(Add `-v` to also remove the MySQL data volume.)*