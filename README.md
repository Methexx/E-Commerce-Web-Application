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
- Home, shop, product details and cart screens use demonstration product data.
- Cart contents are saved in the browser. SAVE20 applies a demo discount; totals and stock limits are calculated locally.
- Newsletter submissions and reviews are demonstrations and are not saved to a server.
- Product images are temporary mappings. Satoshi and Integral CF font files have not yet been added; system fallback fonts are used.
- Spring Boot and the Maven wrapper are initialized with a basic status endpoint.
- No database configuration or credentials have been added.
