"use client";
import Link from "next/link";
import Image from "next/image";
import { ChevronDown, Menu, Search, ShoppingCart, CircleUserRound, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { products, money, salePrice, type Product } from "@/data/products";

type CartItem = { id: number; color: string; size: string; quantity: number };
const sizes = ["Small", "Medium", "Large", "X-Large"];
const colors = ["Black", "White", "Olive"];
const productColors = (p: Product) => (p.id % 2 === 0 ? ["Black", "White"] : ["Black", "Olive"]);
const productSizes = (p: Product) =>
  p.id % 2 === 0 ? ["Medium", "Large", "X-Large"] : ["Small", "Medium", "Large"];
function readCart(): CartItem[] {
  try {
    return JSON.parse(localStorage.getItem("shopco-cart") || "[]") as CartItem[];
  } catch {
    return [];
  }
}
function writeCart(items: CartItem[]) {
  localStorage.setItem("shopco-cart", JSON.stringify(items));
}
function Card({ p }: { p: Product }) {
  return (
    <Link href={`/products/${p.id}`} className="product-card">
      <div className="product-image">
        <Image src={p.image} alt={p.name} fill sizes="(max-width: 700px) 45vw, 25vw" />
      </div>
      <h3>{p.name}</h3>
      <div className="rating" aria-label={`Rated ${p.rating} out of 5`}>
        <span className="rating-stars" aria-hidden="true">
          <span className="rating-stars-filled" style={{ width: `${p.rating * 20}%` }}>
            ★★★★★
          </span>
          <span className="rating-stars-outline">★★★★★</span>
        </span>
        <span>{p.rating.toFixed(1)}/5</span>
      </div>
      <div className="price">
        {money(salePrice(p))}{" "}
        {p.discount > 0 && (
          <>
            <del>{money(p.originalPrice ?? p.price)}</del> <small>-{p.discount}%</small>
          </>
        )}
      </div>
    </Link>
  );
}
function Grid({ items }: { items: Product[] }) {
  return (
    <div className="product-grid">
      {items.map((p) => (
        <Card key={p.id} p={p} />
      ))}
    </div>
  );
}
function Header() {
  const [open, setOpen] = useState(true);
  const [menu, setMenu] = useState(false);
  return (
    <>
      {open && (
        <div className="promo">
          Sign up and get 20% off your first order. <span>Sign Up Now</span>
          <button aria-label="Dismiss announcement" onClick={() => setOpen(false)}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
      )}
      <header className="header container">
        <button
          className="menu-button"
          aria-label="Toggle menu"
          aria-expanded={menu}
          aria-controls="site-navigation"
          onClick={() => setMenu(!menu)}
        >
          <Menu aria-hidden="true" />
        </button>
        <Link className="logo" href="/">
          SHOP.CO
        </Link>
        <nav
          id="site-navigation"
          aria-label="Main navigation"
          className={menu ? "nav open" : "nav"}
        >
          <Link href="/shop">
            Shop <ChevronDown size={16} aria-hidden="true" />
          </Link>
          <Link href="/shop?onSale=true">On Sale</Link>
          <Link href="/shop?sort=newest">New Arrivals</Link>
          <Link href="/#brands">Brands</Link>
        </nav>
        <form action="/shop" className="search">
          <Search size={22} aria-hidden="true" />
          <input name="search" placeholder="Search for products..." aria-label="Search products" />
        </form>
        <Link href="/cart" className="header-icon" aria-label="Shopping cart">
          <ShoppingCart size={24} aria-hidden="true" />
        </Link>
        <span className="header-icon" title="Account">
          <CircleUserRound size={24} aria-hidden="true" />
        </span>
      </header>
    </>
  );
}
function Footer() {
  const [message, setMessage] = useState("");
  return (
    <footer>
      <div className="container">
        <div className="newsletter">
          <h2>STAY UP TO DATE ABOUT OUR LATEST OFFERS</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setMessage("Thanks! This demo does not save subscriptions.");
            }}
          >
            <input
              type="email"
              required
              placeholder="✉  Enter your email address"
              aria-label="Email address"
            />
            <button>Subscribe to Newsletter</button>
            {message && <p role="status">{message}</p>}
          </form>
        </div>
        <div className="footer-grid">
          <div>
            <Link className="logo" href="/">
              SHOP.CO
            </Link>
            <p>
              We have clothes that suit your style and which you’re proud to wear. From women to
              men.
            </p>
            <div className="social-icons">
              {["xTwitter", "facebook", "instagram", "github"].map((icon) => (
                <span className="social-icon" key={icon}>
                  <Image src={`/icons/${icon}.svg`} alt={icon} width={16} height={16} />
                </span>
              ))}
            </div>
          </div>
          {[
            ["COMPANY", "About", "Features", "Works", "Career"],
            [
              "HELP",
              "Customer Support",
              "Delivery Details",
              "Terms & Conditions",
              "Privacy Policy",
            ],
            ["FAQ", "Account", "Manage Deliveries", "Orders", "Payments"],
            ["RESOURCES", "Free eBooks", "Development Tutorial", "How to Blog", "YouTube Playlist"],
          ].map((group) => (
            <div key={group[0]}>
              <h3>{group[0]}</h3>
              {group.slice(1).map((x) => (
                <p key={x}>{x}</p>
              ))}
            </div>
          ))}
        </div>
        <div className="footer-bottom">
          SHOP.CO © 2000–2023, All Rights Reserved{" "}
          <span className="payment-icons">
            {["Visa", "mastercard", "paypal", "applePay", "googlePay"].map((icon) => (
              <Image key={icon} src={`/icons/${icon}.svg`} alt={icon} width={46} height={30} />
            ))}
          </span>
        </div>
      </div>
    </footer>
  );
}
export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      {children}
      <Footer />
    </>
  );
}
const reviews = [
  {
    name: "Sarah M.",
    text: "I'm blown away by the quality and style of the clothes I received from Shop.co. From casual wear to elegant dresses, every piece I've bought has exceeded my expectations.",
  },
  {
    name: "Alex K.",
    text: "Finding clothes that align with my personal style used to be a challenge until I discovered Shop.co. The range of options they offer is truly remarkable, catering to a variety of tastes and occasions.",
  },
  {
    name: "James L.",
    text: "As someone who's always on the lookout for unique fashion pieces, I'm thrilled to have stumbled upon Shop.co. The selection of clothes is not only diverse but also on-point with the latest trends.",
  },
  { name: "Emma R.", text: "Great quality and a smooth shopping experience." },
];
function Reviews() {
  const [start, setStart] = useState(0);
  return (
    <section className="container reviews-section">
      <div className="section-row">
        <h2>OUR HAPPY CUSTOMERS</h2>
        <div>
          <button
            aria-label="Previous reviews"
            onClick={() => setStart((start + reviews.length - 1) % reviews.length)}
          >
            ←
          </button>
          <button aria-label="Next reviews" onClick={() => setStart((start + 1) % reviews.length)}>
            →
          </button>
        </div>
      </div>
      <div className="testimonials">
        {[0, 1, 2].map((i) => {
          const r = reviews[(start + i) % reviews.length];
          return (
            <article className="review" key={r.name}>
              <div className="rating">★★★★★</div>
              <h3>
                {r.name}{" "}
                <Image
                  className="verified-icon"
                  src="/icons/circleCheck.svg"
                  width={19}
                  height={19}
                  alt="Verified"
                />
              </h3>
              <p>“{r.text}”</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
export function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-background" aria-hidden="true">
          <Image src="/images/hero.png" alt="" fill sizes="100vw" priority />
        </div>
        <Image
          className="hero-star hero-star-large"
          src="/icons/big-star.svg"
          alt=""
          width={104}
          height={104}
          aria-hidden="true"
        />
        <Image
          className="hero-star hero-star-small"
          src="/icons/small-star.svg"
          alt=""
          width={56}
          height={56}
          aria-hidden="true"
        />
        <div className="container hero-content">
          <h1>FIND CLOTHES THAT MATCHES YOUR STYLE</h1>
          <p>
            Browse through our diverse range of meticulously crafted garments, designed to bring out
            your individuality and cater to your sense of style.
          </p>
          <Link className="button dark" href="/shop">
            Shop Now
          </Link>
          <div className="stats">
            <div>
              <strong>200+</strong>
              <span>International Brands</span>
            </div>
            <div>
              <strong>2,000+</strong>
              <span>High-Quality Products</span>
            </div>
            <div>
              <strong>30,000+</strong>
              <span>Happy Customers</span>
            </div>
          </div>
        </div>
      </section>
      <div id="brands" className="brands">
        <div className="container">
          {["versace", "zara", "gucci", "prada", "calvin-klein"].map((brand) => (
            <Image
              key={brand}
              src={`/icons/${brand}-logo.svg`}
              alt={brand === "calvin-klein" ? "Calvin Klein" : brand.toUpperCase()}
              width={160}
              height={42}
            />
          ))}
        </div>
      </div>
      <section className="container showcase">
        <h2>NEW ARRIVALS</h2>
        <Grid items={products.slice(0, 4)} />
        <Link className="button outline" href="/shop?sort=newest">
          View All
        </Link>
      </section>
      <section className="container showcase divided">
        <h2>TOP SELLING</h2>
        <Grid items={products.slice(4, 8)} />
        <Link className="button outline" href="/shop?sort=popular">
          View All
        </Link>
      </section>
      <section className="container styles">
        <h2>BROWSE BY DRESS STYLE</h2>
        <div className="style-grid">
          {["Casual", "Formal", "Party", "Gym"].map((s) => (
            <Link
              key={s}
              href={`/shop?style=${s}`}
              style={{ backgroundImage: "url(/images/placeholder.svg)" }}
            >
              {s}
            </Link>
          ))}
        </div>
      </section>
      <Reviews />
    </>
  );
}
export function Shop() {
  const [q, setQ] = useState({
    search: "",
    category: "",
    style: "",
    color: "",
    size: "",
    min: "",
    max: "",
    onSale: false,
    sort: "newest",
    page: 1,
  });
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const v = new URLSearchParams(window.location.search);
      setQ((x) => ({
        ...x,
        search: v.get("search") || "",
        style: v.get("style") || "",
        onSale: v.get("onSale") === "true",
        sort: v.get("sort") || "newest",
      }));
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  const update = (key: string, value: string | boolean) =>
    setQ((x) => ({ ...x, [key]: value, page: 1 }));
  const list = useMemo(() => {
    let a = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q.search.toLowerCase()) &&
        (!q.category || p.category === q.category) &&
        (!q.style || p.style === q.style) &&
        (!q.color || productColors(p).includes(q.color)) &&
        (!q.size || productSizes(p).includes(q.size)) &&
        (!q.min || salePrice(p) >= Number(q.min)) &&
        (!q.max || salePrice(p) <= Number(q.max)) &&
        (!q.onSale || p.discount > 0),
    );
    if (q.sort === "price_asc") a = [...a].sort((a, b) => salePrice(a) - salePrice(b));
    if (q.sort === "price_desc") a = [...a].sort((a, b) => salePrice(b) - salePrice(a));
    if (q.sort === "popular") a = [...a].sort((a, b) => b.rating - a.rating);
    return a;
  }, [q]);
  const pages = Math.max(1, Math.ceil(list.length / 9));
  return (
    <main className="container page">
      <div className="breadcrumb">
        <Link href="/">Home</Link> › Shop
      </div>
      <div className="shop-layout">
        <aside className={`filters ${open ? "show" : ""}`}>
          <h2>Filters</h2>
          <label>
            Category
            <select value={q.category} onChange={(e) => update("category", e.target.value)}>
              <option value="">All categories</option>
              {["T-shirts", "Shirts", "Shorts", "Jeans"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            Price range
            <div className="price-range">
              <input
                type="number"
                min="0"
                placeholder="Min"
                value={q.min}
                onChange={(e) => update("min", e.target.value)}
              />
              <input
                type="number"
                min="0"
                placeholder="Max"
                value={q.max}
                onChange={(e) => update("max", e.target.value)}
              />
            </div>
          </label>
          <label>
            Color
            <select value={q.color} onChange={(e) => update("color", e.target.value)}>
              <option value="">All colors</option>
              {colors.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            Size
            <select value={q.size} onChange={(e) => update("size", e.target.value)}>
              <option value="">All sizes</option>
              {sizes.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            Dress style
            <select value={q.style} onChange={(e) => update("style", e.target.value)}>
              <option value="">All styles</option>
              {["Casual", "Formal", "Party", "Gym"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <button className="button dark" onClick={() => setOpen(false)}>
            Apply Filter
          </button>
        </aside>
        <section>
          <div className="shop-heading">
            <h1>{q.style || "All products"}</h1>
            <p>
              Showing {list.length ? (q.page - 1) * 9 + 1 : 0}–{Math.min(q.page * 9, list.length)}{" "}
              of {list.length} products
            </p>
            <label>
              Sort by{" "}
              <select value={q.sort} onChange={(e) => update("sort", e.target.value)}>
                <option value="newest">Newest</option>
                <option value="popular">Popular</option>
                <option value="price_asc">Price: low to high</option>
                <option value="price_desc">Price: high to low</option>
              </select>
            </label>
            <button className="filter-toggle" onClick={() => setOpen(!open)}>
              Filters
            </button>
          </div>
          {list.length ? (
            <Grid items={list.slice((q.page - 1) * 9, q.page * 9)} />
          ) : (
            <p>No products match your filters.</p>
          )}
          <div className="pagination">
            <button
              disabled={q.page <= 1}
              onClick={() => setQ((x) => ({ ...x, page: x.page - 1 }))}
            >
              ← Previous
            </button>
            <span>
              Page {q.page} of {pages}
            </span>
            <button
              disabled={q.page >= pages}
              onClick={() => setQ((x) => ({ ...x, page: x.page + 1 }))}
            >
              Next →
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
export function ProductDetail({ id }: { id: string }) {
  const p = products.find((x) => x.id === Number(id));
  const [color, setColor] = useState("Black");
  const [size, setSize] = useState("Large");
  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState("Rating & Reviews");
  const [added, setAdded] = useState(false);
  const [form, setForm] = useState(false);
  const [written, setWritten] = useState<{ name: string; comment: string }[]>([]);
  if (!p)
    return (
      <main className="container page">
        <h1>Product not found</h1>
        <Link href="/shop">Browse products</Link>
      </main>
    );
  function add() {
    const cart = readCart();
    const item = cart.find((x) => x.id === p!.id && x.color === color && x.size === size);
    if (item) item.quantity = Math.min(10, item.quantity + quantity);
    else cart.push({ id: p!.id, color, size, quantity });
    writeCart(cart);
    setAdded(true);
  }
  return (
    <main className="container page">
      <div className="breadcrumb">
        <Link href="/">Home</Link> › <Link href="/shop">Shop</Link> › {p.name}
      </div>
      <div className="detail">
        <div className="detail-image">
          <Image src={p.image} alt={p.name} fill sizes="(max-width: 700px) 90vw, 50vw" />
        </div>
        <div>
          <h1>{p.name.toUpperCase()}</h1>
          <div className="rating">
            ★★★★★ <span>{p.rating}/5</span>
          </div>
          <div className="price large">
            {money(salePrice(p))}{" "}
            {p.discount > 0 && (
              <>
                <del>{money(p.originalPrice ?? p.price)}</del> <small>-{p.discount}%</small>
              </>
            )}
          </div>
          <p className="muted">
            This piece is designed for comfort and effortless style, wherever your day takes you.
          </p>
          <div className="detail-group">
            <p>Select Colors</p>
            <div className="sizes">
              {productColors(p).map((c) => (
                <button
                  key={c}
                  className={color === c ? "selected" : ""}
                  onClick={() => setColor(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div className="detail-group">
            <p>Choose Size</p>
            <div className="sizes">
              {productSizes(p).map((s) => (
                <button key={s} className={size === s ? "selected" : ""} onClick={() => setSize(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div className="buy">
            <div className="quantity">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button>
              <span>{quantity}</span>
              <button onClick={() => setQuantity(Math.min(10, quantity + 1))}>+</button>
            </div>
            <button className="button dark" onClick={add}>
              Add to Cart
            </button>
          </div>
          {added && (
            <p role="status">
              Added to cart. <Link href="/cart">View cart →</Link>
            </p>
          )}
        </div>
      </div>
      <div className="tabs">
        {["Product Details", "Rating & Reviews", "FAQs"].map((t) => (
          <button key={t} onClick={() => setTab(t)} className={tab === t ? "active" : ""}>
            {t}
          </button>
        ))}
      </div>
      {tab === "Product Details" ? (
        <p>Comfortable, everyday style.</p>
      ) : tab === "FAQs" ? (
        <p>For sizing and delivery questions, please contact customer support.</p>
      ) : (
        <section>
          <div className="section-row">
            <h2>All Reviews</h2>
            <button className="button dark" onClick={() => setForm(!form)}>
              Write a Review
            </button>
          </div>
          {form && (
            <form
              className="review-form"
              onSubmit={(e) => {
                e.preventDefault();
                const data = new FormData(e.currentTarget);
                setWritten([
                  { name: String(data.get("name")), comment: String(data.get("comment")) },
                  ...written,
                ]);
                setForm(false);
              }}
            >
              <input name="name" required maxLength={60} placeholder="Your name" />
              <textarea name="comment" required maxLength={500} placeholder="Your review" />
              <button className="button dark">Submit review</button>
              <p>Reviews are temporary demo data.</p>
            </form>
          )}
          <div className="testimonials">
            {[
              ...written,
              ...reviews.slice(0, 3).map((r) => ({ name: r.name, comment: r.text })),
            ].map((r, i) => (
              <article className="review" key={i}>
                <div className="rating">★★★★★</div>
                <h3>
                  {r.name} <span className="verified">●</span>
                </h3>
                <p>{r.comment}</p>
              </article>
            ))}
          </div>
        </section>
      )}
      <section className="showcase">
        <h2>YOU MIGHT ALSO LIKE</h2>
        <Grid items={products.filter((x) => x.id !== p.id && x.style === p.style).slice(0, 4)} />
      </section>
    </main>
  );
}
export function Cart() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState(false);
  const [msg, setMsg] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => setItems(readCart()), 0);
    return () => window.clearTimeout(timer);
  }, []);
  function save(next: CartItem[]) {
    setItems(next);
    writeCart(next);
  }
  const subtotal = items.reduce((sum, i) => {
    const p = products.find((p) => p.id === i.id);
    return sum + (p ? salePrice(p) * i.quantity : 0);
  }, 0);
  const discount = applied ? subtotal * 0.2 : 0;
  const delivery = items.length ? 15 : 0;
  return (
    <main className="container page">
      <div className="breadcrumb">
        <Link href="/">Home</Link> › Cart
      </div>
      <h1>YOUR CART</h1>
      <div className="cart-layout">
        <div className="cart-list">
          {items.length === 0 ? (
            <p>
              Your cart is empty. <Link href="/shop">Browse products</Link>
            </p>
          ) : (
            items.map((item, index) => {
              const p = products.find((x) => x.id === item.id);
              if (!p) return null;
              return (
                <div className="cart-item" key={`${item.id}-${item.size}-${item.color}`}>
                  <div className="cart-image">
                    <Image src={p.image} alt={p.name} fill sizes="100px" />
                  </div>
                  <div>
                    <h3>{p.name}</h3>
                    <p>
                      Size: <span>{item.size}</span>
                      <br />
                      Color: <span>{item.color}</span>
                    </p>
                    <strong>{money(salePrice(p))}</strong>
                  </div>
                  <div className="cart-actions">
                    <button
                      className="remove"
                      aria-label={`Remove ${p.name}`}
                      onClick={() => save(items.filter((_, i) => i !== index))}
                    >
                      ✕
                    </button>
                    <div className="quantity">
                      <button
                        onClick={() =>
                          save(
                            items.map((x, i) =>
                              i === index ? { ...x, quantity: Math.max(1, x.quantity - 1) } : x,
                            ),
                          )
                        }
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        onClick={() =>
                          save(
                            items.map((x, i) =>
                              i === index ? { ...x, quantity: Math.min(10, x.quantity + 1) } : x,
                            ),
                          )
                        }
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
        <div className="summary">
          <h2>Order Summary</h2>
          <p>
            Subtotal <strong>{money(subtotal)}</strong>
          </p>
          <p>
            Discount {applied && "(-20%)"} <strong className="remove">-{money(discount)}</strong>
          </p>
          <p>
            Delivery Fee <strong>{money(delivery)}</strong>
          </p>
          <div className="total">
            Total <strong>{money(subtotal - discount + delivery)}</strong>
          </div>
          <form
            className="promo-form"
            onSubmit={(e) => {
              e.preventDefault();
              const valid = code.trim().toUpperCase() === "SAVE20";
              setApplied(valid);
              setMsg(valid ? "Promo code applied" : "Invalid promo code");
            }}
          >
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Add promo code"
            />
            <button className="button dark">Apply</button>
          </form>
          {msg && <p role="status">{msg}</p>}
          <button
            className="button dark checkout"
            onClick={() => setMsg("Checkout is outside the scope of this task.")}
          >
            Go to Checkout →
          </button>
          <p className="demo-note">Demo totals are calculated in your browser.</p>
        </div>
      </div>
    </main>
  );
}
