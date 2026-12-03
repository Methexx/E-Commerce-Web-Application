# SHOP.CO

E-commerce application based on the supplied Figma design. The frontend and backend are initialized; the database choice is pending.

## Run the frontend

Requires Node.js 20.9 or newer.

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:3000.

## Run the database (Docker)

Requires Docker Desktop (the engine must be running).

```powershell
copy .env.example .env      # then replace every change-me value (never commit .env)
docker compose up -d        # start MySQL 8.4 on localhost:3306
docker compose ps           # STATUS should say (healthy)
docker compose --profile tools up -d   # optional: Adminer DB viewer at http://localhost:8081
docker compose down         # stop, keeps the data
docker compose down -v      # stop and DELETE all data
```

Connect with MySQL Workbench: host `127.0.0.1`, port `3306`, user and password from `.env`, schema `shopco`.

## Run the backend

Install JDK 21 and ensure `java -version` works in your terminal. From the project root:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Open http://localhost:8080/api/status to check the backend (`"database":"up"` means MySQL is connected).

## Current status

- Next.js App Router, TypeScript, Tailwind CSS, and ESLint are configured.
- Home, shop, product details and cart screens use demonstration product data.
- Cart contents are saved in the browser. SAVE20 applies a demo discount; totals and stock limits are calculated locally.
- Newsletter submissions and reviews are demonstrations and are not saved to a server.
- Product images are temporary mappings. Satoshi and Integral CF font files have not yet been added; system fallback fonts are used.
- Spring Boot and the Maven wrapper are initialized with a basic status endpoint.
- Sign in, register, forgot password and Google sign-in open from the profile icon. The Spring Boot API (`/api/auth/*`) is built and tested; the frontend still uses the browser-only demo in `frontend/src/services/auth.ts` until it is switched to the API.
- No database configuration or credentials have been added.
