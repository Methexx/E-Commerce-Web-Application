import ProductListSec from "@/app/components/common/ProductListSec";
import BreadcrumbProduct from "@/app/components/product-page/BreadcrumbProduct";
import Header from "@/app/components/product-page/Header";
import Tabs from "@/app/components/product-page/Tabs";
import { getProduct, getRelatedProducts } from "@/services/products";
import { notFound } from "next/navigation";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const productId = Number(id);
  const product = Number.isInteger(productId) ? await getProduct(productId) : null;

  if (!product) notFound();
  const related = await getRelatedProducts(product.id);

  return (
    <main>
      <div className="max-w-frame mx-auto px-4 xl:px-0">
        <hr className="h-[1px] border-t-black/10 mb-5 sm:mb-6" />
        <BreadcrumbProduct title={product.title} category={product.category} />
        <section className="mb-11">
          <Header data={product} />
        </section>
        <Tabs productId={product.id} />
      </div>
      <div className="mb-[50px] sm:mb-20">
        <ProductListSec title="You might also like" data={related} />
      </div>
    </main>
  );
}
