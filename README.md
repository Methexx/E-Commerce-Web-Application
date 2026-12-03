# SHOP.CO

E-commerce application based on the supplied Figma design. The frontend and backend are initialized; the database choice is pending.

## Run the frontend

Requires Node.js 20.9 or newer. Copy `frontend/.env.example` to `frontend/.env.local` first (API address and optional Google client ID).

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

## Google sign-in (optional)

1. Google Cloud Console > APIs & Services > OAuth consent screen (External, app name SHOP.CO).
2. Credentials > Create credentials > OAuth client ID > Web application, with the authorised JavaScript origin `http://localhost:3000`.
3. Put the client ID in the root `.env` as `GOOGLE_CLIENT_ID` and in `frontend/.env.local` as `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, then restart the backend and the frontend.

## Run order

1. `docker compose up -d` (database)
2. `cd backend; .\mvnw.cmd spring-boot:run` (API on port 8080)
3. `cd frontend; npm run dev` (site on port 3000)

## Current status

- Next.js App Router, TypeScript, Tailwind CSS, and ESLint are configured.
- Home, shop, product details and cart screens use demonstration product data.
- Cart contents are saved in the browser. SAVE20 applies a demo discount; totals and stock limits are calculated locally.
- Newsletter submissions and reviews are demonstrations and are not saved to a server.
- Product images are temporary mappings. Satoshi and Integral CF font files have not yet been added; system fallback fonts are used.
- Spring Boot and the Maven wrapper are initialized with a basic status endpoint.
- Sign in, register, forgot password, change password and Google sign-in work against the Spring Boot API (`/api/auth/*`, httpOnly cookie). Facebook and Apple are marked "Soon". Locally the reset-password link is printed in the backend console instead of being emailed.
- No database configuration or credentials have been added.
