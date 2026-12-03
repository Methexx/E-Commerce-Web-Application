export default function Home() {
  return (
    <main className="min-h-screen bg-[var(--color-background)] text-[var(--color-foreground)]">
      <div className="bg-[var(--color-foreground)] px-4 py-2 text-center text-sm text-[var(--color-background)]">
        Sign up and get 20% off your first order.
      </div>
      <header className="mx-auto flex w-full max-w-7xl items-center px-6 py-6 md:px-10">
        <span className="text-3xl font-black tracking-tighter">SHOP.CO</span>
      </header>
      <section className="bg-[var(--color-surface)] px-6 py-20 md:px-10 md:py-28">
        <div className="mx-auto max-w-7xl">
          <h1 className="max-w-2xl text-5xl leading-none font-black tracking-tight md:text-7xl">
            FIND CLOTHES THAT MATCHES YOUR STYLE
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-[var(--color-text-muted)]">
            Browse our collection and find pieces that fit your style.
          </p>
        </div>
      </section>
    </main>
  );
}
