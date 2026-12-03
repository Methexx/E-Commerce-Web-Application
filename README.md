# SHOP.CO

A full-stack clothing store built from a Figma design: a **Next.js** storefront, a **Spring Boot** REST API and a **MySQL** database. Browse and filter products, read and write reviews, sign in (email or Google), keep a cart, and subscribe to a newsletter.

| Part | Technology |
|---|---|
| Frontend | Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion, Radix UI |
| Backend | Java 21, Spring Boot (Web, Data JPA, Security, Validation), Lombok, Maven |
| Database | MySQL 8.4 (Docker locally, Aiven in the cloud later) |
| Auth | JWT in an httpOnly cookie, BCrypt passwords, Google sign-in |
| Tests | JUnit and MockMvc on an in-memory H2 database (30 tests) |

## How it fits together

```mermaid
flowchart LR
    U[Browser] --> N[Next.js :3000]
    N -->|REST + cookies| A[Spring Boot API :8080]
    A --> S[Services]
    S --> R[JPA repositories]
    R --> D[(MySQL :3306)]
```

- The home, shop and product pages are Server Components that load their data from the API on every request, so they always show what is in the database.
- The browser keeps only two httpOnly cookies from the API: `shopco_token` (the login) and `shopco_cart` (the guest cart id). JavaScript cannot read either.
- Folder guide: `frontend/src/app` (pages and components), `frontend/src/services` (API calls), `frontend/src/context` (auth and cart state), `backend/src/main/java/com/methum/shopco` (`controller`, `service`, `repository`, `entity`, `dto`, `config`, `exception`), `Docs/` (API, database, architecture, plan).

## What is done

### Storefront (frontend)
- **Home:** dismissible banner, navbar, hero, brands, New Arrivals and Top Selling (View All shows more shuffled items), dress-style cards that grow on hover, auto-sliding reviews that pause on hover, newsletter box with validation and animation, footer.
- **Shop:** filters (category, price, colours, sizes, dress style) that update the list live, sorting, search, On Sale, and 12 pages of numbered pagination. Filters live in the URL, so links can be shared.
- **Product page:** gallery, colour and size pickers, quantity, tabs, related products, and reviews with sorting, a rating filter, Load More and a Write a Review form.
- **Cart:** quantity, remove, promo code (auto-capitalised), totals.
- **Sign in:** a pop-up from the profile icon with log in, register (password strength meter), forgot password, change password, profile, a Google button, and a reset-password page. The banner link and cart hint open it.

### Backend (Spring Boot)
| Area | What it does |
|---|---|
| **Authentication** | Register, log in, log out, current user, change name, change password; BCrypt hashing; JWT cookie (7 days, 30 with "remember me"); a failed-login limit (5 tries in 15 minutes); forgot and reset password with hashed single-use tokens (the link prints in the backend console locally); Google sign-in that verifies the Google token. |
| **Products** | List with search, category, style, colours, sizes, price range, On Sale, four sorts and pagination; product details; new arrivals, top selling, related and curated lists; filter options (colours and sizes in display order). |
| **Reviews** | Per-product reviews with sort, rating filter and paging; anyone can post one (linked to the account when signed in); the home-page testimonials. |
| **Cart** | Guest carts (cookie) and customer carts (account), saved in the database; add, change quantity, remove; promo code `SAVE20`; server-side prices; 20% welcome discount for signed-in customers (not stacked with the promo); guest cart merges into the customer's cart on login; logging out leaves an empty cart. |
| **Newsletter** | Saves subscribers; rejects invalid and duplicate emails. |
| **Platform** | Shared error format, input validation, CORS for the frontend, database health on `/api/status`, seed data loaded on start. |

### Data in the database
All the data the site shows is stored in MySQL: 100 products with images, 1,350 colour/size variants, 1,200 product reviews, 6 testimonials, filter colours and sizes, and the promo code. `backend/src/main/resources/data.sql` loads it on every start (safe to repeat). Tables are created automatically.

## Run it

You need Docker Desktop, JDK 21 and Node.js 20.9+. Copy `.env.example` to `.env` (replace the `change-me` values) and `frontend/.env.example` to `frontend/.env.local`. Never commit `.env`.

```powershell
# 1. Database (leave running)
docker compose up -d
docker compose ps                      # should say (healthy)

# 2. Backend, in a new terminal (API on http://localhost:8080)
cd backend
.\mvnw.cmd spring-boot:run

# 3. Frontend, in a new terminal (site on http://localhost:3000)
cd frontend
npm install
npm run dev
```

- Check the API at http://localhost:8080/api/status (`"database":"up"`).
- Optional table viewer: `docker compose --profile tools up -d`, then http://localhost:8081.
- Stop: Ctrl+C in each terminal; `docker compose down` keeps the data, `docker compose down -v` deletes it.
- Backend tests: `cd backend; .\mvnw.cmd test`. Frontend checks: `cd frontend; npm run lint; npm run typecheck; npm run build`.

### Google sign-in (optional)
1. Google Cloud Console > APIs & Services > OAuth consent screen (External, app name SHOP.CO).
2. Credentials > Create credentials > OAuth client ID > Web application, with the authorised origin `http://localhost:3000`.
3. Put the ID in `.env` as `GOOGLE_CLIENT_ID` and in `frontend/.env.local` as `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, then restart both.

## API overview
Base URL `http://localhost:8080/api`. Full details are in `Docs/API.md`.

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/register`, `/auth/login`, `/auth/google`, `/auth/logout`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/change-password`; `GET` and `PATCH /auth/me` |
| Products | `GET /products`, `/products/{id}`, `/products/new-arrivals`, `/products/top-selling`, `/products/curated`, `/products/filters`, `/products/{id}/related` |
| Reviews | `GET` and `POST /products/{id}/reviews`, `GET /testimonials` |
| Cart | `GET /carts/current`, `POST /carts/current/items`, `PATCH` and `DELETE /carts/current/items/{id}`, `POST /carts/current/promo-code` |
| Other | `POST /newsletter`, `GET /status` |

## Status and what is next

**Not finished yet**
- The frontend cart and the newsletter box still use the browser; the backend for both is built and tested, and connecting them is the next small step. Until then the cart shows the old browser-stored totals.
- Checkout shows "Checkout is outside the scope of this task."
- Facebook and Apple sign-in are marked "Soon". Reset links are printed in the console instead of being emailed.

**Planned (backend first)**
1. Connect the cart and newsletter to the API.
2. Orders and checkout with a mock payment, order history and stock updates.
3. Verified-purchase reviews with helpful votes.
4. Wishlist and recently viewed.
5. Search suggestions with MySQL full-text search.
6. Rate limiting, indexes, API documentation page, and cloud deployment (Aiven MySQL, Render, Vercel; a `aiven` profile already exists).

## Notes
- Fonts: Satoshi and Integral CF are in `frontend/src/app/fonts`.
- Product photos are in `frontend/public/images`; the database stores only their paths.
- The UI components come from a third-party template (MIT); keep its license file in the repository.
