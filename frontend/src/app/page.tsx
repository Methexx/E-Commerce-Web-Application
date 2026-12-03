import ProductListSec from "@/app/components/common/ProductListSec";
import Brands from "@/app/components/homepage/Brands";
import DressStyle from "@/app/components/homepage/DressStyle";
import Header from "@/app/components/homepage/Hero";
import Reviews from "@/app/components/homepage/Reviews";
import { allProducts, newArrivalsData, topSellingData } from "@/data/products";
import { reviewsData } from "@/data/reviews";

export default function Home() {
  return (
    <>
      <Header />
      <Brands />
      <main className="my-[50px] sm:my-[72px]">
        <ProductListSec
          title="NEW ARRIVALS"
          data={newArrivalsData}
          pool={allProducts}
          viewAllLink="/shop?sort=newest"
        />
        <div className="max-w-frame mx-auto px-4 xl:px-0">
          <hr className="h-[1px] border-t-black/10 my-10 sm:my-16" />
        </div>
        <div className="mb-[50px] sm:mb-20">
          <ProductListSec
            title="top selling"
            data={topSellingData}
            pool={allProducts}
            viewAllLink="/shop?sort=popular"
          />
        </div>
        <div className="mb-[50px] sm:mb-20">
          <DressStyle />
        </div>
        <Reviews data={reviewsData} />
      </main>
    </>
  );
}
