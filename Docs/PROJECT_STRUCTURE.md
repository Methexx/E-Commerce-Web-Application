# Project Structure

```text
shop-co/
├── AGENTS.md
├── README.md
├── .gitignore
├── package.json              # Husky and lint-staged only
├── .husky/                   # pre-commit, commit-msg, pre-push
├── .vscode/                  # extensions.json, settings.json
├── docs/
├── frontend/
│   ├── .env.example          # NEXT_PUBLIC_API_URL=http://localhost:8080/api
│   ├── .prettierrc
│   ├── eslint.config.mjs
│   ├── public/{images,icons,fonts}/
│   └── src/
│       ├── app/
│       │   ├── layout.tsx
│       │   ├── page.tsx
│       │   ├── globals.css
│       │   ├── shop/page.tsx
│       │   ├── products/[id]/page.tsx
│       │   └── cart/page.tsx
│       ├── components/
│       │   ├── layout/       # AnnouncementBar, Navbar, Footer, Newsletter
│       │   ├── ui/           # Button, Container, SectionHeading, StarRating,
│       │   │                 # PriceDisplay, Breadcrumb, QuantitySelector, Pagination
│       │   ├── product/      # ProductCard, ProductGrid, ProductGallery,
│       │   │                 # ColorSelector, SizeSelector
│       │   ├── shop/         # FilterSidebar
│       │   ├── review/       # ReviewCard, ReviewCarousel, ReviewForm
│       │   └── cart/         # CartItem, OrderSummary
│       ├── context/          # CartContext.tsx
│       ├── services/         # api.ts, products.ts, reviews.ts, cart.ts, newsletter.ts
│       ├── types/            # product.ts, review.ts, cart.ts, api.ts
│       ├── lib/              # formatting helpers
│       └── data/             # static brands, testimonials, FAQs
└── backend/
    ├── pom.xml
    ├── mvnw, mvnw.cmd
    └── src/main/
        ├── java/com/methum/shopco/
        │   ├── ShopcoApplication.java
        │   ├── config/       # CorsConfig
        │   ├── controller/   # Product, Review, Cart, Newsletter
        │   ├── service/
        │   ├── repository/
        │   ├── entity/
        │   ├── dto/
        │   └── exception/    # GlobalExceptionHandler
        └── resources/
            ├── application.properties
            └── data.sql
```

Hooks and custom hooks stay inside their feature unless shared. Create folders only when they have content.

Naming: components `PascalCase.tsx`; other TypeScript files `camelCase.ts`; Java classes `PascalCase`; database `snake_case`.
