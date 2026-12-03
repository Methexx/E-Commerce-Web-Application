# SHOP.CO

A full-stack clothing store built from a Figma design: a **Next.js** storefront, a **Spring Boot** REST API and a **MySQL** database. Visitors browse and filter 100 products, read and write reviews, sign up with an emailed code or with Google, keep a cart with a welcome discount, and subscribe to a newsletter that sends a branded welcome email.

| Part | Technology |
|---|---|
| Frontend | Next.js 16 (App Router, Server Components), React 19, TypeScript, Tailwind CSS 4, Framer Motion, Radix UI, Lenis |
| Backend | Java 21, Spring Boot 4 (Web, Data JPA, Security, OAuth2 Resource Server, Validation, Mail), Lombok, Maven |
| Database | MySQL 8.4 in Docker (Aiven MySQL for the cloud later) |
| Auth | JWT in an httpOnly cookie, BCrypt, 6-digit email verification, Google Identity Services |
| Email | SMTP (Gmail or any provider) with black, colourful HTML templates |
| Tests | JUnit 5 and MockMvc on in-memory H2 (30 tests, mail sender mocked) |

---

## Contents
1. [Architecture](#architecture)
2. [Database design](#database-design)
3. [API design](#api-design)
4. [Features](#features)
5. [Run it locally](#run-it-locally)
6. [Configuration](#configuration)
7. [Project structure](#project-structure)
8. [Testing](#testing)
9. [Status and roadmap](#status-and-roadmap)

---

## Architecture

### System overview
```mermaid
flowchart LR
    subgraph Client["Browser"]
        UI["Next.js pages<br/>(React 19, Tailwind, Lenis)"]
    end

    subgraph Front["Next.js server :3000"]
        SC["Server Components<br/>fetch data per request"]
    end

    subgraph Back["Spring Boot API :8080"]
        SEC["Security filter<br/>JWT cookie, CORS"]
        CTRL["REST controllers"]
        SVC["Services<br/>business rules, pricing"]
        REPO["JPA repositories"]
    end

    DB[("MySQL 8.4<br/>Docker :3306")]
    SMTP["SMTP server<br/>(Gmail)"]
    GOOGLE["Google Identity<br/>(sign-in + public keys)"]

    UI -- "page requests" --> SC
    SC -- "GET /api/products, /reviews ..." --> SEC
    UI -- "fetch with cookies<br/>(auth, cart, reviews, newsletter)" --> SEC
    SEC --> CTRL --> SVC --> REPO --> DB
    SVC -- "verification, reset,<br/>newsletter emails" --> SMTP
    UI -- "Google button" --> GOOGLE
    SVC -- "verify ID token (JWKS)" --> GOOGLE
```

- **Pages load from the database.** Home, shop and product pages are Server Components that call the API on every request (`cache: "no-store"`), so they always show what is in MySQL.
- **Interactive parts** (sign-in, reviews, newsletter, cart) call the API from the browser with `credentials: "include"`.
- **Two httpOnly cookies** carry state: `shopco_token` (the signed-in user's JWT) and `shopco_cart` (the guest cart id). JavaScript can read neither.

### Backend layers
```mermaid
flowchart TB
    C["controller/<br/>AuthController, ProductController, ReviewController,<br/>CartController, NewsletterController, StatusController"]
    D["dto/<br/>request and response records (frontend field names)"]
    S["service/<br/>AuthService, JwtService, GoogleTokenVerifier, PasswordResetService,<br/>AuthMailService, LoginAttemptService, CurrentUserResolver,<br/>ProductService + ProductSpecifications, ReviewService, CartService"]
    R["repository/<br/>Spring Data JPA (+ Specifications for filters)"]
    E["entity/<br/>JPA entities mapped to MySQL tables"]
    X["exception/<br/>ApiException + GlobalExceptionHandler (one error format)"]
    G["config/<br/>SecurityConfig, AuthProperties"]

    C --> D
    C --> S
    S --> R --> E
    C -. errors .-> X
    G -. secures .-> C
```

### Sign-up with an emailed code
```mermaid
sequenceDiagram
    actor U as Visitor
    participant W as Next.js (browser)
    participant A as Spring Boot API
    participant D as MySQL
    participant M as SMTP

    U->>W: Fill in name, email, password
    W->>A: POST /api/auth/register
    A->>D: Save user (BCrypt hash, email_verified = false,<br/>hashed 6-digit code, expires in 10 min)
    A->>M: Send black HTML email with the code
    A-->>W: 201 "Check your email"
    U->>W: Type the code
    W->>A: POST /api/auth/verify-email (+ guest cart cookie)
    A->>D: Check code (max 5 tries), mark verified,<br/>merge guest cart into the account
    A-->>W: 200 user + Set-Cookie shopco_token (httpOnly)
```

### Cart ownership and merging
```mermaid
sequenceDiagram
    actor U as Visitor
    participant A as API
    participant D as MySQL

    U->>A: POST /api/carts/current/items (no login)
    A->>D: Create guest cart (UUID)
    A-->>U: Set-Cookie shopco_cart=UUID
    U->>A: POST /api/auth/login (cookie: shopco_cart)
    A->>D: Move guest items into the customer's cart<br/>(same product/size/colour lines add up, max 10)
    A-->>U: Set-Cookie shopco_token, clear shopco_cart
    U->>A: GET /api/carts/current
    A-->>U: Priced on the server: subtotal, 20% welcome<br/>or SAVE20 (no stacking), $15 delivery, total
    U->>A: POST /api/auth/logout
    A-->>U: Both cookies cleared, next cart starts empty
```

---

## Database design

Tables are created by Hibernate (`ddl-auto=update`) and filled by `backend/src/main/resources/data.sql` on every start (`INSERT IGNORE`, so restarts are safe).

```mermaid
erDiagram
    USERS {
        bigint id PK
        varchar name
        varchar email UK
        varchar password_hash "BCrypt, null for Google-only"
        varchar provider "LOCAL or GOOGLE"
        varchar google_sub UK
        boolean email_verified
        varchar verification_code_hash "BCrypt of the 6-digit code"
        timestamp verification_expires_at
        int verification_attempts
        timestamp verification_sent_at
        varchar role "USER or ADMIN"
        timestamp created_at
    }
    PASSWORD_RESET_TOKENS {
        bigint id PK
        bigint user_id FK
        varchar token_hash UK "SHA-256"
        timestamp expires_at
        timestamp used_at
    }
    PRODUCTS {
        bigint id PK
        varchar name
        text description
        decimal price
        decimal original_price
        int discount_percent
        decimal rating
        varchar category
        varchar dress_style
        int sold_count
        int stock
        varchar home_section "new-arrivals or top-selling"
        int home_position
        boolean curated
        int legacy_review_count
        timestamp created_at
    }
    PRODUCT_IMAGES {
        bigint id PK
        bigint product_id FK
        varchar url
        int sort_order
    }
    PRODUCT_VARIANTS {
        bigint id PK
        bigint product_id FK
        varchar color_name
        varchar color_hex
        varchar size
        int stock
    }
    REVIEWS {
        bigint id PK
        bigint product_id FK
        bigint user_id "optional, set when signed in"
        varchar author_name
        decimal rating
        text comment
        timestamp created_at
    }
    TESTIMONIALS {
        bigint id PK
        varchar author_name
        decimal rating
        text content
        timestamp created_at
    }
    CARTS {
        char id PK "UUID"
        bigint user_id "null for guest carts"
        varchar promo_code
        timestamp created_at
        timestamp updated_at
    }
    CART_ITEMS {
        bigint id PK
        char cart_id FK
        bigint product_id FK
        varchar size
        varchar color
        int quantity "1 to 10"
    }
    PROMO_CODES {
        bigint id PK
        varchar code UK "SAVE20"
        int discount_percent
        boolean active
    }
    NEWSLETTER_SUBSCRIBERS {
        bigint id PK
        varchar email UK
        timestamp created_at
    }
    FILTER_COLORS {
        bigint id PK
        varchar name UK
        varchar hex
        int sort_order
    }
    FILTER_SIZES {
        bigint id PK
        varchar name UK
        int sort_order
    }

    USERS ||--o{ PASSWORD_RESET_TOKENS : "requests"
    USERS |o..o{ CARTS : "owns (user_id)"
    USERS |o..o{ REVIEWS : "writes (user_id)"
    PRODUCTS ||--o{ PRODUCT_IMAGES : "has"
    PRODUCTS ||--o{ PRODUCT_VARIANTS : "comes in"
    PRODUCTS ||--o{ REVIEWS : "receives"
    PRODUCTS ||--o{ CART_ITEMS : "added as"
    CARTS ||--o{ CART_ITEMS : "contains"
    PROMO_CODES |o..o{ CARTS : "applied to (code)"
```

Solid lines are foreign keys; dotted lines are logical links stored as plain columns (a guest cart has no user, a review can be anonymous).

| Table | Seed rows | Notes |
|---|---|---|
| `products` | 100 | Same ids, names, prices, discounts and ratings as the original design |
| `product_images` | 116 | Paths to `frontend/public/images`; extra images become the gallery |
| `product_variants` | 1,350 | Colour and size combinations used by the filters |
| `reviews` | 1,200 | 12 per product; unique on product + author + time |
| `testimonials` | 6 | Home page "Our happy customers" carousel |
| `filter_colors` / `filter_sizes` | 10 / 9 | Filter palette in display order |
| `promo_codes` | 1 | `SAVE20` (20%) |
| `users`, `carts`, `cart_items`, `password_reset_tokens`, `newsletter_subscribers` | 0 | Filled by visitors |

Key rules enforced by the schema: one account per email, one Google account per user, one cart line per product + size + colour, one review per author per moment, unique subscriber emails.

---

## API design

Base URL: `http://localhost:8080/api`. JSON in and out, errors always look like `{ "status", "message", "errors": { "field": "reason" } }`. Full request and response examples are in [`Docs/API.md`](Docs/API.md).

```mermaid
flowchart LR
    API(["/api"])

    API --> AUTH["/auth"]
    AUTH --> A1["POST /register"]
    AUTH --> A2["POST /verify-email"]
    AUTH --> A3["POST /resend-verification"]
    AUTH --> A4["POST /login"]
    AUTH --> A5["POST /google"]
    AUTH --> A6["POST /logout"]
    AUTH --> A7["POST /forgot-password"]
    AUTH --> A8["POST /reset-password"]
    AUTH --> A9["GET, PATCH /me 🔒"]
    AUTH --> A10["POST /change-password 🔒"]

    API --> PROD["/products"]
    PROD --> P1["GET / (search, filters, sort, page)"]
    PROD --> P2["GET /{id}"]
    PROD --> P3["GET /{id}/related"]
    PROD --> P4["GET /new-arrivals"]
    PROD --> P5["GET /top-selling"]
    PROD --> P6["GET /curated"]
    PROD --> P7["GET /filters"]
    PROD --> P8["GET, POST /{id}/reviews"]

    API --> T["GET /testimonials"]

    API --> CART["/carts/current"]
    CART --> C1["GET /"]
    CART --> C2["POST /items"]
    CART --> C3["PATCH, DELETE /items/{id}"]
    CART --> C4["POST /promo-code"]

    API --> N["POST /newsletter"]
    API --> S["GET /status"]
```

🔒 = needs the `shopco_token` cookie. Everything else is public; the cart and reviews recognise a signed-in user when the cookie is present.

| Area | Endpoint | What it does |
|---|---|---|
| Auth | `POST /auth/register` | Creates an unverified account and emails a 6-digit code |
| | `POST /auth/verify-email` | Checks the code, signs in, merges the guest cart |
| | `POST /auth/resend-verification` | Sends a fresh code (at most once a minute) |
| | `POST /auth/login` | Email + password, "remember me" (7 or 30 days), 5 failed tries per 15 min |
| | `POST /auth/google` | Verifies a Google ID token; creates or links the account |
| | `POST /auth/logout` | Clears the login and cart cookies |
| | `POST /auth/forgot-password` | Emails a single-use reset link (same answer for unknown emails) |
| | `POST /auth/reset-password` | Sets a new password with the token (30 min, one use) |
| | `GET` / `PATCH /auth/me` | Current user; change display name |
| | `POST /auth/change-password` | Needs the current password (Google-only users can set one) |
| Products | `GET /products` | `search`, `category`, `style`, `colors`, `sizes`, `minPrice`, `maxPrice`, `onSale`, `sort` (popular, newest, price-asc, price-desc), `page`, `limit` |
| | `GET /products/{id}`, `/{id}/related` | Details with gallery; four related items |
| | `GET /products/new-arrivals`, `/top-selling`, `/curated`, `/filters` | Home sections, "View All" pool, filter options |
| Reviews | `GET /products/{id}/reviews` | `sort` (latest, oldest, most-relevant), `rating`, `page`, `limit`, plus the display count |
| | `POST /products/{id}/reviews` | Name, rating, comment; linked to the account when signed in |
| | `GET /testimonials` | Home page carousel |
| Cart | `GET /carts/current` | Lines and server-side totals |
| | `POST /carts/current/items` | Add product + size + colour + quantity (stock checked) |
| | `PATCH` / `DELETE /carts/current/items/{id}` | Change quantity (1 to 10) or remove |
| | `POST /carts/current/promo-code` | Apply `SAVE20` (case-insensitive) |
| Newsletter | `POST /newsletter` | Saves the email and sends the welcome email; 409 if already subscribed |
| Health | `GET /status` | `{ "status": "ok", "database": "up" }` |

---

## Features

### Storefront
**Home**
- Dismissible top banner: "Sign Up Now" opens the register form; signed-in users see a welcome message about their 20% discount.
- Sticky navbar with Shop menu, search, cart badge and account menu.
- Hero that fits the first screen on any desktop together with the black brand bar; the photo stays pinned to the content frame and scales with the screen height.
- Animated statistics (200+, 2,000+, 30,000+) that count up and replay on hover.
- New Arrivals and Top Selling rows; "View All" reveals more shuffled products from the database.
- "Browse by dress style" cards that grow on hover while the neighbouring card shrinks.
- Customer reviews carousel that slides on its own and pauses on hover.

**Shop**
- Filters for category, price range (two-handle slider), colours, sizes and dress style that apply instantly, with no Apply button.
- Filters, sort, search and page live in the URL, so any view can be bookmarked or shared.
- Sorting (most popular, newest, price low to high, high to low), On Sale view, numbered pagination (9 per page), mobile filter drawer.

**Product page**
- Image gallery, colour and size pickers, quantity stepper, discount badge.
- Tabs for details, reviews and FAQs; "You might also like" related products.
- Reviews with sorting, rating filter, Load More and a Write a Review form saved to the database.

**Cart**
- Quantity changes, remove, promo code that capitalises itself as you type, order summary with discount and delivery.
- Signed-in customers see the 20% welcome discount.

**Account (pop-up modal from the profile icon)**
- Log in, register with a password strength meter, 6-digit email code step, resend code.
- Forgot password and a reset-password page from the emailed link.
- Profile with name editing, change password, log out.
- Real Google sign-in button (Google Identity Services) with a clear message if it cannot load.

**Newsletter**
- Footer box validates the email ("fill in your email first", then "include @"), shakes on errors, shows a loading state, then an animated "Subscribed" tick.

**Feel and polish**
- Lenis smooth scrolling across the site; turns itself off for visitors who prefer reduced motion and never hijacks scrolling inside modals, drawers or the mobile menu.
- Framer Motion entrance animations, Satoshi and Integral CF fonts, design tokens in `globals.css`.
- Responsive from phones to 2560px monitors.

### Backend
| Area | Highlights |
|---|---|
| **Authentication** | BCrypt passwords, JWT (HS256) in an httpOnly cookie, SameSite Lax locally and Secure + None in the cloud profile, "remember me", login rate limit, identical error for wrong email or password, stale cookies never block public pages |
| **Email verification** | 6-digit code hashed with BCrypt, 10-minute expiry, 5 attempts, resend throttled to once a minute |
| **Password reset** | Random token stored as SHA-256, 30-minute expiry, single use, no hint whether an email exists |
| **Google sign-in** | Token signature checked against Google's public keys, plus audience, issuer, expiry and `email_verified`; links to an existing account with the same email |
| **Emails** | Verification code, password reset and newsletter welcome, all in one black layout with a rainbow gradient bar, gradient buttons, plain-text fallback and solid-colour fallbacks for Outlook and Gmail |
| **Catalogue** | JPA Specifications for combined filters (colours and sizes as independent `EXISTS` subqueries), stable sorting with id tie-breaks, batch-loaded images to avoid N+1 queries |
| **Reviews** | Sort and rating filter on the server, rating filter rounds half up, display count keeps the original "(451)" style numbers |
| **Cart** | Guest and customer carts, merge on login, server-side pricing with `BigDecimal` and HALF_UP rounding, welcome discount vs promo code without stacking, stock check (409), quantity 1 to 10 |
| **Newsletter** | Unique emails (case-insensitive), welcome email that never fails the subscription |
| **Platform** | One error format with per-field messages, Bean Validation, CORS with credentials for the frontend, `/api/status` health check, `.env` loaded automatically, `local` and `aiven` profiles |

---

## Run it locally

You need **Docker Desktop**, **JDK 21** and **Node.js 20.9+**.

```powershell
# 0. Settings (once)
copy .env.example .env                         # fill in the change-me values and SMTP details
copy frontend\.env.example frontend\.env.local

# 1. Database (leave it running)
docker compose up -d
docker compose ps                              # should say (healthy)

# 2. Backend, in a new terminal: http://localhost:8080
cd backend
.\mvnw.cmd spring-boot:run

# 3. Frontend, in a new terminal: http://localhost:3000
cd frontend
npm install
npm run dev
```

- Check the API: http://localhost:8080/api/status should report `"database":"up"`.
- Optional table viewer (Adminer): `docker compose --profile tools up -d`, then http://localhost:8081.
- Stop: Ctrl+C in each terminal. `docker compose down` keeps the data; `docker compose down -v` deletes it (the seed data comes back on the next start).
- Open the site at `http://localhost:3000` (not `127.0.0.1`), which is the origin Google sign-in and CORS expect.

---

## Configuration

Root `.env` (read by Docker and by the backend; never committed):

| Variable | Purpose |
|---|---|
| `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_ROOT_PASSWORD`, `MYSQL_PORT` | Docker MySQL |
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | Backend datasource |
| `JWT_SECRET` | Base64 key, at least 32 bytes |
| `GOOGLE_CLIENT_ID` | Google OAuth Web client ID (optional) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD`, `SMTP_AUTH`, `SMTP_STARTTLS` | Email delivery (for Gmail: `smtp.gmail.com`, 587, an App Password) |
| `AUTH_MAIL_FROM` | Sender, for example `SHOP.CO <you@gmail.com>` |

`frontend/.env.local`:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8080/api` |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Same value as `GOOGLE_CLIENT_ID` |

### Google sign-in setup
1. Google Cloud Console → APIs & Services → **OAuth consent screen**: External, app name SHOP.CO, support email. While in Testing, add your Gmail addresses under **Test users**.
2. **Credentials → Create credentials → OAuth client ID → Web application**. Authorised JavaScript origins: `http://localhost:3000` and `http://localhost`. No redirect URI or client secret is needed.
3. Put the client ID in both `.env` files and restart the backend and `npm run dev`.

---

## Project structure

```
.
├── backend/                    Spring Boot API
│   └── src/main/java/com/methum/shopco/
│       ├── config/             SecurityConfig, AuthProperties
│       ├── controller/         REST endpoints
│       ├── dto/                request and response objects
│       ├── entity/             JPA entities (tables)
│       ├── exception/          ApiException, GlobalExceptionHandler
│       ├── repository/         Spring Data repositories
│       └── service/            business logic, pricing, email, JWT, Google
│   └── src/main/resources/     application*.properties, data.sql (seed)
├── frontend/                   Next.js storefront
│   └── src/
│       ├── app/                pages (/, /shop, /products/[id], /cart, /reset-password) and components
│       ├── context/            AuthContext, CartContext
│       ├── lib/                pricing, URL query helpers, validation
│       └── services/           API calls (api, auth, products, reviews, cart, newsletter)
├── Docs/                       API, database, architecture, plan, workflow
├── docker-compose.yml          MySQL 8.4 (+ optional Adminer)
└── .env.example                settings template
```

---

## Testing

```powershell
cd backend;  .\mvnw.cmd test                   # 30 integration tests on H2, no Docker or SMTP needed
cd frontend; npm run lint; npm run typecheck; npm run build
```

The backend tests cover registration with the emailed code, login and rate limiting, Google sign-in (mocked verifier), password reset and change, every catalogue filter and sort, reviews, guest and customer carts with merging and discounts, and the newsletter including its welcome email.

---

## Status and roadmap

**Done:** storefront UI, all catalogue and review data in MySQL, authentication with email verification and Google, branded emails, server-side cart API, newsletter with welcome email, smooth scrolling.

**In progress:** the cart page still keeps items in the browser; its API (`/api/carts/current`) is built and tested, and connecting `CartContext` to it is the next step.

**Planned (backend first, UI after approval)**
1. Connect the cart page to the cart API.
2. Orders and checkout with a mock payment, order history and stock updates.
3. Verified-purchase reviews with helpful votes.
4. Wishlist and recently viewed.
5. Search suggestions with MySQL full-text search.
6. Rate limiting on write endpoints, extra indexes, OpenAPI page, and deployment (Aiven MySQL, Render, Vercel; the `aiven` profile is ready).

## Notes
- Product photos live in `frontend/public/images`; the database stores only their paths.
- Fonts: Satoshi and Integral CF in `frontend/src/app/fonts`.
- The UI components started from an MIT-licensed template; keep its license file in the repository.
