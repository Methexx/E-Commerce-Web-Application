import ProductListSec from "@/app/components/common/ProductListSec";
import Brands from "@/app/components/homepage/Brands";
import DressStyle from "@/app/components/homepage/DressStyle";
import Header from "@/app/components/homepage/Hero";
import Reviews from "@/app/components/homepage/Reviews";
import {
  getCuratedProducts,
  getNewArrivals,
  getTestimonials,
  getTopSelling,
} from "@/services/products";

export default async function Home() {
  const [newArrivals, topSelling, curated, testimonials] = await Promise.all([
    getNewArrivals(),
    getTopSelling(),
    getCuratedProducts(),
    getTestimonials(),
  ]);

  return (
    <>
      {/* On desktop the hero and the brand bar share the first screen (see .hero-screen in globals.css). */}
      <div className="hero-screen">
        <Header />
        <Brands />
      </div>
      <main className="my-[50px] sm:my-[72px]">
        <ProductListSec
          title="NEW ARRIVALS"
          data={newArrivals}
          pool={curated}
          viewAllLink="/shop?sort=newest"
        />
        <div className="max-w-frame mx-auto px-4 xl:px-0">
          <hr className="h-[1px] border-t-black/10 my-10 sm:my-16" />
        </div>
        <div className="mb-[50px] sm:mb-20">
          <ProductListSec
            title="top selling"
            data={topSelling}
            pool={curated}
            viewAllLink="/shop?sort=popular"
          />
        </div>
        <div className="mb-[50px] sm:mb-20">
          <DressStyle />
        </div>
        <Reviews data={testimonials} />
      </main>
    </>
  );
}
