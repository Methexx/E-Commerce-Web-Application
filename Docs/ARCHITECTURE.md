# Architecture

```mermaid
flowchart LR
    U[Browser] --> N[Next.js frontend :3000]
    N -->|REST / JSON| C[Spring Boot controllers :8080]
    C --> S[Services]
    S --> R[JPA repositories]
    R --> D[(MySQL on Aiven)]
```

## Add to cart

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as API
    participant D as MySQL
    B->>A: POST /api/carts (only if no cart ID stored)
    A->>D: Insert cart
    A-->>B: cart UUID, saved in localStorage
    B->>A: POST /api/carts/{id}/items
    A->>D: Check variant stock, save item
    A-->>B: Cart with server-calculated totals
```

## Decisions
- Layered backend with DTOs keeps the API separate from the database.
- Guest cart, because the task does not ask for authentication.
- The server owns prices, totals and stock checks.
- Product and listing data is fetched in Server Components with `cache: "no-store"`. Cart, filters and forms are Client Components.
- Shop filters live in the URL query string.
- CORS allows only the frontend origin (`APP_CORS_ORIGIN`, default `http://localhost:3000`).
