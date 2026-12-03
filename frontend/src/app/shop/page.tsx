import Link from "next/link";
import { FiSliders } from "react-icons/fi";
import BreadcrumbShop from "@/app/components/shop-page/BreadcrumbShop";
import Filters from "@/app/components/shop-page/filters";
import MobileFilters from "@/app/components/shop-page/filters/MobileFilters";
import SortSelect from "@/app/components/shop-page/SortSelect";
import ProductCard from "@/app/components/common/ProductCard";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/app/components/ui/pagination";
import { PAGE_SIZE, buildShopHref, parseShopQuery } from "@/lib/shopQuery";
import { getFilterOptions, getProducts } from "@/services/products";

type ShopPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/** Figma pattern: 1 2 3 ... n-2 n-1 n, widened around the current page. */
const pageWindow = (page: number, total: number): (number | null)[] => {
  const wanted = new Set([1, 2, 3, page - 1, page, page + 1, total - 2, total - 1, total]);
  const pages = [...wanted].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const result: (number | null)[] = [];
  pages.forEach((n, i) => {
    if (i > 0 && n - pages[i - 1] > 1) result.push(null);
    result.push(n);
  });
  return result;
};

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const query = parseShopQuery(await searchParams);
  const [{ items, page, totalItems, totalPages }, options] = await Promise.all([
    getProducts(query, PAGE_SIZE),
    getFilterOptions(),
  ]);
  const first = totalItems === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const last = Math.min(page * PAGE_SIZE, totalItems);
  const heading = query.search
    ? `Results for "${query.search}"`
    : query.style || query.category || (query.onSale ? "On Sale" : "All Products");
  const href = (target: number) => buildShopHref({ ...query, page: target });

  return (
    <main className="pb-20">
      <div className="max-w-frame mx-auto px-4 xl:px-0">
        <hr className="h-[1px] border-t-black/10 mb-5 sm:mb-6" />
        <BreadcrumbShop current={heading} />
        <div className="flex md:space-x-5 items-start">
          <div className="hidden md:block min-w-[295px] max-w-[295px] border border-black/10 rounded-[20px] px-5 md:px-6 py-5 space-y-5 md:space-y-6">
            <div className="flex items-center justify-between">
              <span className="font-bold text-black text-xl">Filters</span>
              <FiSliders className="text-2xl text-black/40" />
            </div>
            <Filters key={JSON.stringify(query)} query={query} options={options} />
          </div>
          <div className="flex flex-col w-full space-y-5">
            <div className="flex flex-col lg:flex-row lg:justify-between">
              <div className="flex items-center justify-between">
                <h1 className="font-bold text-2xl md:text-[32px]">{heading}</h1>
                <MobileFilters key={JSON.stringify(query)} query={query} options={options} />
              </div>
              <div className="flex flex-col sm:items-center sm:flex-row">
                <span className="text-sm md:text-base text-black/60 mr-3">
                  Showing {first}-{last} of {totalItems} Products
                </span>
                <SortSelect query={query} />
              </div>
            </div>
            {items.length > 0 ? (
              <div className="w-full grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5">
                {items.map((product) => (
                  <ProductCard key={product.id} data={product} />
                ))}
              </div>
            ) : (
              <div className="py-20 text-center text-black/60">
                <p className="mb-4">No products match your filters.</p>
                <Link href="/shop" className="underline text-black font-medium">
                  Clear all filters
                </Link>
              </div>
            )}
            {totalPages > 1 && (
              <>
                <hr className="border-t-black/10" />
                <Pagination className="justify-between">
                  <PaginationPrevious
                    href={href(page - 1)}
                    aria-disabled={page <= 1}
                    className={
                      page <= 1
                        ? "border border-black/10 pointer-events-none opacity-50"
                        : "border border-black/10"
                    }
                  />
                  <PaginationContent>
                    {pageWindow(page, totalPages).map((n, i) => (
                      <PaginationItem key={`${n}-${i}`}>
                        {n === null ? (
                          <PaginationEllipsis className="text-black/50 font-medium text-sm" />
                        ) : (
                          <PaginationLink
                            href={href(n)}
                            isActive={n === page}
                            className="text-black/50 font-medium text-sm"
                          >
                            {n}
                          </PaginationLink>
                        )}
                      </PaginationItem>
                    ))}
                  </PaginationContent>
                  <PaginationNext
                    href={href(page + 1)}
                    aria-disabled={page >= totalPages}
                    className={
                      page >= totalPages
                        ? "border border-black/10 pointer-events-none opacity-50"
                        : "border border-black/10"
                    }
                  />
                </Pagination>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
