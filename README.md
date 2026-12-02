# GadgetGrid Microservices

A microservices-based e-commerce backend built with Spring Boot, Spring Cloud, MySQL, RabbitMQ, and Docker Compose.

## Key Features
- **Service Discovery & API Gateway:** Centralized routing via Spring Cloud Gateway (`8085`), Angular/Swagger CORS support, and dynamic service registration with Netflix Eureka (`8761`).
- **Stateless JWT Security & RBAC:** User registration, email-based login, role-bearing JWTs (`USER` and `ADMIN`), gateway-level access control with `X-User-Id` and `X-User-Role` header propagation, and an automated `AdminDataSeeder`.
- **Inter-Service Communication:** Synchronous REST calls using OpenFeign (Order ↔ Payment) and asynchronous event messaging via RabbitMQ.
- **Aggregated API Documentation:** Interactive Swagger / OpenAPI 3 UI hosted at the API Gateway covering all business microservices.
- **Containerized & CI-Ready:** Full multi-container setup with Docker Compose and automated build/test verification via GitHub Actions.

## Architecture & Services

| Service | Port | Description |
| :--- | :--- | :--- |
| **frontend** | `4200` | Angular web application, served by Nginx with API requests proxied to the gateway |
| **service-registry** | `8761` | Netflix Eureka Server for service discovery |
| **api-gateway** | `8085` | Spring Cloud Gateway entry point, JWT/RBAC enforcement, CORS & aggregated Swagger UI |
| **auth-service** | `8086` | User registration, login, role-bearing JWT generation, default admin seeding, and RabbitMQ events |
| **product-catalog-service** | `8082` | Product inventory and catalog management |
| **order-service** | `8083` | Cart, order checkout, and admin order management |
| **payment-service** | `8084` | Payment processing integrated with Order Service via OpenFeign |
| **mysql** | `3307` (container `3306`) | MySQL 8.4 database server |
| **rabbitmq** | `5672` / `15672` | Message broker and management UI |

## Tech Stack
- **Backend:** Java 21, Spring Boot, Spring Security (JWT & RBAC), Spring Data JPA, Spring Cloud Gateway, Netflix Eureka, OpenFeign
- **Frontend:** Angular 22, Tailwind CSS v4, Nginx
- **Database & Messaging:** MySQL 8.4, RabbitMQ
- **API Documentation & Testing:** Swagger / OpenAPI 3 (`springdoc-openapi`), Postman, JUnit 5, Mockito
- **DevOps & CI:** Docker, Docker Compose, GitHub Actions, Maven

## Project Structure
```text
GadgetGrid-Microservices/
├── .github/workflows/       # GitHub Actions CI pipeline
├── frontend/                # Angular 22 + Tailwind CSS v4 web application
├── api-gateway/             # Spring Cloud Gateway, RBAC filter, CORS & aggregated Swagger UI
├── auth-service/            # Authentication, JWT, AdminDataSeeder & RabbitMQ producer
├── product-catalog-service/ # Product catalog & inventory
├── order-service/           # Cart, customer orders & admin order management
├── payment-service/         # Payment processing
├── service-registry/        # Netflix Eureka Server
├── mysql-init/              # Database initialization scripts
├── postman/                 # Exported role-based end-to-end Postman collection
└── docker-compose.yml       # Multi-container orchestration
```

## Role-Based Access Control (RBAC)

Every public signup via `POST /api/auth/register` is automatically assigned the `USER` role. A default `ADMIN` account is seeded automatically on startup by `AdminDataSeeder`.

- **Default Admin Credentials (Local/Dev):** `admin@gadgetgrid.com` / `Admin@123`

| Access Level | Endpoints |
| :--- | :--- |
| **Public (No Token)** | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/products/**`, `/swagger-ui.html`, `/v3/api-docs/**` |
| **Authenticated (`USER` & `ADMIN`)** | `/api/cart/**`, `POST /api/orders/place`, `GET /api/orders`, `GET /api/orders/{orderId}`, `/api/payments/**` |
| **`ADMIN` Only (`403` for `USER`)** | `POST /api/products`, `PUT /api/products/{id}`, `DELETE /api/products/{id}`, `GET /api/orders/admin/all`, `PATCH /api/orders/{orderId}/status` |

## Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running
- Git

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
   The frontend starts automatically at `http://localhost:4200`.

3. **Verify all containers are running:**
   ```bash
   docker compose ps
   ```

4. **Check service registration & dashboards:**
   - **Swagger UI (Aggregated API Docs):** `http://localhost:8085/swagger-ui.html`
   - **Frontend:** `http://localhost:4200`
   - **Eureka Dashboard:** `http://localhost:8761`
   - **RabbitMQ Management UI:** `http://localhost:15672` (default: `guest` / `guest`)

## API Documentation & Postman Collection

- **Interactive Swagger UI:** Open `http://localhost:8085/swagger-ui.html` and use the top-right **Select a definition** dropdown to switch between **Auth Service**, **Product Catalog Service**, **Order Service**, and **Payment Service**. Click **Authorize** and paste your raw JWT token (`USER` or `ADMIN`) to test protected endpoints directly in the browser.
- **Postman Collection:** A role-based end-to-end collection is available at `postman/GadgetGrid.postman_collection.json`, organized into four folders:
   - **Auth:** Admin Login, Register User, and User Login (post-response scripts automatically populate `{{adminToken}}` and `{{userToken}}`).
   - **Admin Flow:** Product CRUD, viewing all customer orders, and updating order status (`"PENDING"`, `"PAID"`, `"CANCELLED"`).
   - **Customer Flow:** Public product browsing, cart operations, order placement, and payment processing.
   - **RBAC Negative tests:** Verifies that `USER` tokens receive `403 Forbidden` on admin-only routes.

## Quick API Smoke Test (via API Gateway)

1. **Register a standard `USER`:**
   ```http
   POST http://localhost:8085/api/auth/register
   Content-Type: application/json

   {
     "username": "testuser",
     "email": "testuser@gadgetgrid.com",
     "password": "Password@123"
   }
   ```

2. **Log in to get a JWT token (returns `jwtToken`, `role`, `email`, and `username`):**
   ```http
   POST http://localhost:8085/api/auth/login
   Content-Type: application/json

   {
     "email": "testuser@gadgetgrid.com",
     "password": "Password@123"
   }
   ```

3. **Browse products (public) or call a protected customer endpoint:**
   ```http
   GET http://localhost:8085/api/products
   ```
   ```http
   GET http://localhost:8085/api/orders
   Authorization: Bearer <user-jwt-token>
   ```

4. **Log in as `ADMIN` and access an admin-only endpoint:**
   ```http
   POST http://localhost:8085/api/auth/login
   Content-Type: application/json

   {
     "email": "admin@gadgetgrid.com",
     "password": "Admin@123"
   }
   ```
   ```http
   GET http://localhost:8085/api/orders/admin/all
   Authorization: Bearer <admin-jwt-token>
   ```

## Stopping the Services
```bash
docker compose down
```
*(Add `-v` to also remove the MySQL data volume.)*