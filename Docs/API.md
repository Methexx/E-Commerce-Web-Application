# API Documentation

Base URL: `http://localhost:8080/api`. JSON only. No authentication.

## Endpoints

| Method | Path | Purpose | Success |
|---|---|---|---|
| GET | `/products` | List, search, filter, sort, paginate | 200 |
| GET | `/products/new-arrivals?limit=4` | Newest products | 200 |
| GET | `/products/top-selling?limit=4` | Highest `sold_count` | 200 |
| GET | `/products/filters` | Categories, styles, colors, sizes, price range | 200 |
| GET | `/products/{id}` | Product details | 200 |
| GET | `/products/{id}/related?limit=4` | Same dress style, excluding itself | 200 |
| GET | `/products/{id}/reviews?sort=latest&page=0&limit=6` | Reviews | 200 |
| POST | `/products/{id}/reviews` | Add review | 201 |
| POST | `/carts` | Create empty cart | 201 |
| GET | `/carts/{cartId}` | Get cart | 200 |
| POST | `/carts/{cartId}/items` | Add item | 200 |
| PATCH | `/carts/{cartId}/items/{itemId}` | Set quantity | 200 |
| DELETE | `/carts/{cartId}/items/{itemId}` | Remove item | 200 |
| POST | `/carts/{cartId}/promo-code` | Apply promo code | 200 |
| POST | `/newsletter` | Subscribe | 201 |

All cart endpoints return the full cart.

## Authentication

Cookie based. Login, register and Google sign-in set an `httpOnly` cookie named `shopco_token` (a signed JWT, 7 days, or 30 days with remember me). The browser sends it automatically, so the frontend must call the API with `credentials: "include"`. CORS allows only `APP_CORS_ORIGIN` with credentials.

| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| POST | `/auth/register` | `{ "name", "email", "password" }` | 201 + user + cookie | 400 validation, 409 email exists |
| POST | `/auth/login` | `{ "email", "password", "remember" }` | 200 + user + cookie | 400, 401 (same message for unknown email or wrong password), 429 after 5 failures in 15 min |
| POST | `/auth/google` | `{ "credential" }` (Google ID token) | 200 + user + cookie | 401 invalid token, 503 not configured |
| GET | `/auth/me` | none | 200 user | 401 |
| PATCH | `/auth/me` | `{ "name" }` | 200 user | 400, 401 |
| POST | `/auth/change-password` | `{ "currentPassword", "newPassword" }` (the current one is only needed if the account already has a password) | 200 | 400 field errors, 401 |
| POST | `/auth/logout` | none | 200, clears the cookie | none |
| POST | `/auth/forgot-password` | `{ "email" }` | 200 always (never reveals whether the email exists) | 400 |
| POST | `/auth/reset-password` | `{ "token", "password" }` | 200 | 400 invalid, used or expired token |

User: `{ "id": "1", "name": "Jamie Rivera", "email": "jamie@example.com", "provider": "password" }` (`provider` is `password` or `google`).
Rules: name 1-60; email valid and unique (stored lowercase); password 8-72 characters with an upper case letter, a lower case letter and a number. Passwords are stored as BCrypt hashes. In local development the reset link is written to the backend console instead of being emailed.

## Product query parameters
`search`, `category`, `style`, `colors`, `sizes` (comma separated), `minPrice`, `maxPrice`, `onSale`,
`sort` = `newest` | `popular` | `price_asc` | `price_desc`, `page` (default 0), `limit` (default 9, max 50).
Price filtering and sorting use the discounted price.

## Responses

Product page:
```json
{
  "items": [
    {
      "id": 1,
      "name": "T-shirt with Tape Details",
      "imageUrl": "/images/products/1.png",
      "price": 120.00,
      "originalPrice": null,
      "discountPercent": 0,
      "rating": 4.5,
      "reviewCount": 12
    }
  ],
  "page": 0,
  "limit": 9,
  "totalItems": 1,
  "totalPages": 1
}
```

Product details: the item fields above plus `description`, `category`, `dressStyle`, `images` (array of URLs) and
`variants` (`{ "id", "colorName", "colorHex", "size", "stock" }`).
`new-arrivals`, `top-selling` and `related` return an array of items.

Filters:
```json
{
  "categories": ["TSHIRT"],
  "styles": ["CASUAL"],
  "colors": [{ "name": "Black", "hex": "#000000" }],
  "sizes": ["Small"],
  "minPrice": 80.00,
  "maxPrice": 260.00
}
```

Review page: same paging fields; each item is `{ "id", "authorName", "rating", "comment", "createdAt" }`.
Review sort: `latest`, `highest`, `lowest`.

Cart:
```json
{
  "id": "8b1f6c1e-2f4a-4c3e-9a55-0d7f1c2b9a11",
  "items": [
    {
      "id": 1,
      "productId": 1,
      "variantId": 3,
      "name": "Gradient Graphic T-shirt",
      "imageUrl": "/images/products/1.png",
      "colorName": "White",
      "size": "Large",
      "unitPrice": 145.00,
      "quantity": 1,
      "lineTotal": 145.00
    }
  ],
  "promoCode": "SAVE20",
  "discountPercent": 20,
  "subtotal": 145.00,
  "discount": 29.00,
  "deliveryFee": 15.00,
  "total": 131.00
}
```

## Request bodies and validation

| Endpoint | Body | Rules |
|---|---|---|
| Add review | `{ "authorName", "rating", "comment" }` | name 1-60, rating 1-5, comment 1-500 |
| Add item | `{ "variantId", "quantity" }` | quantity >= 1 and within stock; same variant increases quantity |
| Set quantity | `{ "quantity" }` | >= 1 and within stock |
| Promo code | `{ "code" }` | must exist and be active; case-insensitive |
| Newsletter | `{ "email" }` | valid and not already subscribed |

## Pricing
- Unit price = `price * (100 - discount_percent) / 100`, 2 decimals, HALF_UP.
- `originalPrice` is null when there is no discount.
- Subtotal = sum of unit price x quantity.
- Discount = subtotal x promo percent / 100.
- Delivery = 15.00 (confirm against Figma); 0 for an empty cart.
- Total = subtotal - discount + delivery.

## Errors
```json
{ "status": 400, "message": "Validation failed", "errors": { "rating": "must be at most 5" } }
```

| Status | When |
|---|---|
| 400 | Invalid input or promo code |
| 404 | Product, cart or item not found (including an item from another cart) |
| 409 | Not enough stock, or email already subscribed |
