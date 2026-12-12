# ShopFinder

A full-stack web application for discovering local shops and searching products with prices and availability, paired with a shopkeeper portal to register shops and manage product inventory.

## Tech Stack

- **Frontend:** React 19, React Router 7, Tailwind CSS 3, Create React App (`shopfinder-frontend/`)
- **Backend:** Java 21, Spring Boot 3.5.6, Spring Web, Spring Data MongoDB (`demo/demo/`)
- **Database:** MongoDB (`shopFinder` database with `logins`, `products`, and `shopkeepers` collections)
- **Deployment:** Heroku (`Procfile`, `system.properties`) & Netlify (`shopfinder-frontend/netlify.toml`)

## Project Structure

```text
s3project/
├── demo/
│   └── demo/                    # Spring Boot backend (Maven)
│       ├── Procfile
│       ├── pom.xml
│       ├── system.properties
│       └── src/main/java/com/example/demo/
│           ├── DemoApplication.java
│           ├── HelloController.java
│           ├── controller/      # LoginController, ProductController, ShopkeeperController
│           ├── model/           # Login, Product, Shopkeeper
│           └── repository/      # MongoDB repositories
└── shopfinder-frontend/         # React frontend
    ├── netlify.toml
    ├── package.json
    ├── tailwind.config.js
    └── src/
        ├── App.js               # Routes: /, /login, /register, /user, /shopkeeper-dashboard
        ├── config.js            # API endpoint configuration
        └── components/          # Pages and shared UI components
```

## Features

- **Customer Product Search (`/user`):** Search products by name (case-insensitive), view shop name, price (`₹`), and availability status, and sort results by price (low-to-high / high-to-low).
- **Shopkeeper Onboarding (`/register` & `/login`):** Two-step shopkeeper registration (`register-step1` for credentials, `register-step2` for shop profile details) and authentication.
- **Shopkeeper Dashboard (`/shopkeeper-dashboard`):** View, add, update, and manage products associated with the logged-in shop.

## Prerequisites

- **Java 21** (JDK 21)
- **Maven** (or use the included Maven Wrapper `mvnw` / `mvnw.cmd`)
- **Node.js & npm**
- **MongoDB** (local instance on port `27017` or a MongoDB Atlas connection string)

## Environment Variables

### Backend (`demo/demo/src/main/resources/application.properties`)

| Variable | Default | Description |
| --- | --- | --- |
| `MONGODB_URI` | `mongodb://localhost:27017/shopFinder` | MongoDB connection string |
| `MONGODB_DB` | `shopFinder` | MongoDB database name |
| `PORT` | `8080` | HTTP server port |
| `FRONTEND_ORIGIN` | `http://localhost:3000` | Allowed CORS origin for API controllers |

### Frontend (`shopfinder-frontend/src/config.js`)

| Variable | Default | Description |
| --- | --- | --- |
| `REACT_APP_API_URL` | `http://localhost:8080/api` | Base URL for backend API requests |

## Running Locally

1. **Start MongoDB** locally on `localhost:27017` (or set `MONGODB_URI` to your MongoDB Atlas URI).

2. **Run the Spring Boot backend:**
   ```bash
   cd demo/demo
   ./mvnw spring-boot:run
   ```
   On Windows PowerShell:
   ```powershell
   cd demo\demo
   .\mvnw.cmd spring-boot:run
   ```
   The backend starts at `http://localhost:8080`.

3. **Run the React frontend:**
   ```bash
   cd shopfinder-frontend
   npm install
   npm start
   ```
   The frontend starts at `http://localhost:3000`.

## API Endpoints

### Health / Demo
- `GET /` — Returns `"Spring Boot is running successfully!"`
- `GET /test` — Returns `"This is your first API endpoint!"`

### Authentication (`/api/auth`)
- `POST /api/auth/login` — Authenticate with `username` and `password`
- `POST /api/auth/register-step1` — Create initial shopkeeper account
- `POST /api/auth/register-step2` — Complete profile (`name`, `address`, `phone`, `email`)

### Products (`/api/products`)
- `GET /api/products` — List all products
- `GET /api/products/{id}` — Get product by ID
- `GET /api/products/shop/{shopName}` — List products for a specific shop
- `GET /api/products/search?name=...` — Search products by name
- `POST /api/products` — Create a product (`name`, `price`, `shopName`, optional `availability`)
- `PUT /api/products/{id}` — Update a product
- `DELETE /api/products/{id}` — Delete a product

### Shopkeepers (`/api/shopkeepers`)
- `GET /api/shopkeepers` — List all shopkeepers
- `GET /api/shopkeepers/{name}` — Get shopkeeper by name
- `GET /api/shopkeepers/search?location=...` — Search shopkeepers by location

## Deployment

- **Backend (Heroku):** Configured with Java 21 in `demo/demo/system.properties` and `web: java -Dserver.port=$PORT -jar target/demo-0.0.1-SNAPSHOT.jar` in `demo/demo/Procfile`. Set `MONGODB_URI`, `MONGODB_DB`, and `FRONTEND_ORIGIN` in Heroku config vars.
- **Frontend (Netlify):** Configured in `shopfinder-frontend/netlify.toml` (`npm run build`, publishing `build/`). Update the `/api/*` redirect target in `netlify.toml` (or set `REACT_APP_API_URL`) to point to your deployed backend URL.
