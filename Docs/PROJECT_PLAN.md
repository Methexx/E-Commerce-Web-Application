# Project Plan

## 1. Company requirements
- E-commerce web app that closely follows the Figma design, with working frontend and backend.
- Next.js, Spring Boot, PostgreSQL or MySQL (this project uses MySQL).
- GitHub repository, accessible to reviewers, with complete source.
- Detailed README: overview, setup, technologies, implementation details, architecture diagram, database design, API documentation.
- Reply with the repository link by 5:00 PM, December 3, 2026.

Figma: https://www.figma.com/design/3z6kwKFsw68wESfhezDdqO/E-commerce-Website-Template--Freebie---Community---Copy-?node-id=0-1

## 2. Stack
- Frontend: Next.js (App Router), TypeScript, Tailwind CSS, Lucide React, React Context
- Backend: Java 21, Spring Boot, Maven, Lombok, Spring Web, Spring Data JPA, Validation
- Database: MySQL, cloud hosted on Aiven (MySQL Connector/J)
- Tools: VS Code, Postman, MySQL Workbench, Git

## 3. Scope

### `/` Home
Announcement bar (dismissible), navbar (shop dropdown, search, On Sale, New Arrivals, Brands, cart and account icons), hero, brand showcase, New Arrivals, Top Selling, Browse by Dress Style, testimonial carousel, newsletter, footer.

### `/shop` Listing
Breadcrumb, product grid, result count, filters (category, price, color, size, dress style), apply, sorting, pagination, mobile layout.

### `/products/[id]` Details
Breadcrumb, gallery, name, description, rating, price and discount, color, size, quantity, add to cart, tabs (details, reviews, FAQs), review sorting, write review, load more, related products, stock validation.

### `/cart`
Items with image, name, size, color and price; change quantity; remove; persistence; subtotal, discount, delivery fee, promo code, total; checkout button.

### Fixed behaviour
- Guest cart; the cart UUID is kept in `localStorage`.
- Brands, testimonials and FAQs are static content.
- Account icon opens the sign in / register dialog. Checkout button shows "Checkout is outside the scope of this task".
- On Sale -> `/shop?onSale=true`; New Arrivals -> `/shop?sort=newest`; Brands -> brand showcase.

### Out of scope
Admin dashboard, checkout, payments, wishlist, order history, deployment.
Authentication was added at the owner's request (register, log in, Google sign-in, password reset); see `API.md`.

## 4. Phases

| # | Time | Deliverable | Done when | Suggested commits |
|---|---|---|---|---|
| 0 | 11:00-11:30 | Both apps, database, Prettier, ESLint, hooks, CORS | Both run; hooks work | `chore: initialize frontend and backend`, `chore: add lint, format and git hooks` |
| 1 | 11:30-12:20 | Entities, seed data, product APIs | Postman returns products | `feat(db): add entities and seed data`, `feat(api): add product endpoints` |
| 2 | 12:20-1:15 | Tokens, shared components, home | Home shows database products | `feat(ui): add layout components`, `feat(home): add home page` |
| 3 | 1:15-2:15 | Shop page | Filters, sort, pages work | `feat(shop): add filtering and pagination` |
| 4 | 2:15-3:15 | Product details and reviews | Review is saved | `feat(product): add details page`, `feat(reviews): add reviews` |
| 5 | 3:15-4:00 | Cart, promo, newsletter | Cart survives refresh; totals correct | `feat(cart): add cart and promo code`, `feat(newsletter): add subscription` |
| 6 | 4:00-4:45 | README, responsive fixes, testing | Checklist below passes | `fix: ...`, `docs: complete readme` |
| 7 | 4:45-5:00 | Submit | Link sent | none |

If behind, ask for approval to cut in this order: newsletter, carousel animation, review sorting, extra filters.
Never cut the README or the list -> details -> cart flow.

## 5. Submission checklist
- [ ] Fresh clone runs by following the README
- [ ] Lint, format, type check and builds pass
- [ ] Desktop and mobile layouts checked
- [ ] No secrets in the repository or its history
- [ ] Diagrams render on GitHub; API docs match the code
- [ ] Reviewers can access the repository
- [ ] Repository link replied before 5:00 PM
