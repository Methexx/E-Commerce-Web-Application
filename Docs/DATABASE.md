# Database Design (MySQL)

```mermaid
erDiagram
    PRODUCTS ||--o{ PRODUCT_IMAGES : has
    PRODUCTS ||--o{ PRODUCT_VARIANTS : has
    PRODUCTS ||--o{ REVIEWS : receives
    CARTS ||--o{ CART_ITEMS : contains
    PRODUCT_VARIANTS ||--o{ CART_ITEMS : selected_in
    PROMO_CODES |o--o{ CARTS : applied_to
    USERS ||--o{ PASSWORD_RESET_TOKENS : requests

    PRODUCTS {
        bigint id PK
        varchar name
        text description
        decimal price
        int discount_percent
        varchar category
        varchar dress_style
        int sold_count
        datetime created_at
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
        varchar author_name
        int rating
        varchar comment
        datetime created_at
    }
    CARTS {
        char(36) id PK
        bigint promo_code_id FK
        datetime created_at
    }
    CART_ITEMS {
        bigint id PK
        char(36) cart_id FK
        bigint variant_id FK
        int quantity
    }
    PROMO_CODES {
        bigint id PK
        varchar code UK
        int discount_percent
        boolean active
    }
    USERS {
        bigint id PK
        varchar name
        varchar email UK
        varchar password_hash "null for Google-only accounts"
        varchar provider "LOCAL or GOOGLE"
        varchar google_sub UK
        varchar role
        datetime created_at
    }
    PASSWORD_RESET_TOKENS {
        bigint id PK
        bigint user_id FK
        varchar token_hash UK "SHA-256, raw token never stored"
        datetime expires_at
        datetime used_at
    }
    NEWSLETTER_SUBSCRIBERS {
        bigint id PK
        varchar email UK
        datetime created_at
    }
```

## Rules
- All columns are `NOT NULL` except `carts.promo_code_id`.
- Money: `DECIMAL(10,2)` and `BigDecimal`.
- `price > 0`; `discount_percent` 0-100; `stock >= 0`; `rating` 1-5; `quantity >= 1`.
- Unique: variants `(product_id, color_name, size)`; cart items `(cart_id, variant_id)`.
- Indexes: `products(category)`, `products(dress_style)`, foreign keys.
- `category`: `TSHIRT`, `SHIRT`, `SHORTS`, `HOODIE`, `JEANS`
- `dress_style`: `CASUAL`, `FORMAL`, `PARTY`, `GYM`
- `size`: Java enum stored as text; take the list from Figma.
- IDs use `GenerationType.IDENTITY` (MySQL `AUTO_INCREMENT`).
- Cart UUIDs are stored as text: annotate `carts.id` with `@JdbcTypeCode(SqlTypes.CHAR)`.
- Average rating and review count are calculated, not stored.

## Local setup (Docker)
`docker compose up -d` starts MySQL 8.4 (see the README). Spring Boot reads `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` from the environment or the root `.env` file, and creates the tables on start (`ddl-auto=update`).

## Setup (Aiven)
1. Create a free MySQL service in the Aiven console.
2. Copy the host, port, database (`defaultdb`), user and password.
3. Set the environment variables below in the terminal that runs the backend.

| Variable | Value |
|---|---|
| `DB_URL` | `jdbc:mysql://HOST:PORT/defaultdb?sslMode=REQUIRED` |
| `DB_USERNAME` | Aiven user |
| `DB_PASSWORD` | Aiven password (never commit) |
| `APP_CORS_ORIGIN` | optional, default `http://localhost:3000` |

Dependency: `com.mysql:mysql-connector-j` ("MySQL Driver" in Spring Initializr).

```properties
spring.datasource.url=${DB_URL}
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}
spring.datasource.hikari.maximum-pool-size=5
spring.jpa.hibernate.ddl-auto=update
spring.jpa.open-in-view=false
spring.jpa.defer-datasource-initialization=true
spring.sql.init.mode=always
app.cors.origin=${APP_CORS_ORIGIN:http://localhost:3000}
```

## Seed data (`data.sql`)
- Products from the Figma design, with images, variants and reviews; promo code `SAVE20` (20%).
- Use fixed IDs with `INSERT IGNORE` so restarts are safe. `AUTO_INCREMENT` moves past them automatically.
- `INSERT IGNORE` can hide bad rows as warnings, so check row counts after the first run.
