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

## Run the backend

Install JDK 21 and ensure `java -version` works in your terminal. From the project root:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Open http://localhost:8080/api/status to check the backend.

## Current status

- Next.js App Router, TypeScript, Tailwind CSS, and ESLint are configured.
- The home route contains an initial branded layout. The full Figma screens and interactions are still to be built.
- Spring Boot and the Maven wrapper are initialized with a basic status endpoint.
- No database configuration or credentials have been added.
