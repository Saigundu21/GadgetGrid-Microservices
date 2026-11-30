# GadgetGrid Microservices

A microservices-based e-commerce backend built with Spring Boot, Spring Cloud, MySQL, RabbitMQ, and Docker Compose.

## Architecture & Services

| Service | Port | Description |
| :--- | :--- | :--- |
| **service-registry** | `8761` | Netflix Eureka Server for service discovery |
| **api-gateway** | `8085` | Spring Cloud Gateway entry point & JWT routing |
| **auth-service** | `8086` | User registration, login, JWT generation, and RabbitMQ events |
| **product-catalog-service** | `8082` | Product inventory and catalog management |
| **order-service** | `8083` | Cart and order checkout processing |
| **payment-service** | `8084` | Payment processing integrated with Order Service |
| **mysql** | `3307` (container `3306`) | MySQL 8.4 database server |
| **rabbitmq** | `5672` / `15672` | Message broker and management UI |

## Tech Stack
* **Backend:** Java 21, Spring Boot, Spring Security (JWT), Spring Data JPA, Spring Cloud Gateway, Netflix Eureka, OpenFeign
* **Database & Messaging:** MySQL 8.4, RabbitMQ
* **DevOps & CI:** Docker, Docker Compose, GitHub Actions, Maven

## Prerequisites
* [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running
* Git

## Running the Project with Docker Compose

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Saigundu21/GadgetGrid-Microservices.git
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
    * **Eureka Dashboard:** `http://localhost:8761`
    * **RabbitMQ Management UI:** `http://localhost:15672` (default: `guest` / `guest`)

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