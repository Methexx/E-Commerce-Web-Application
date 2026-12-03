import { Product } from "@/app/types/product.types";

export const allProducts: Product[] = [
  {
    id: 1,
    title: "T-shirt with Tape Details",
    srcUrl: "/images/pic1.png",
    price: 120,
    discount: { amount: 0, percentage: 0 },
    rating: 4.5,
    category: "T-shirts",
    style: "Casual",
  },
  {
    id: 2,
    title: "Skinny Fit Jeans",
    srcUrl: "/images/pic2.png",
    price: 240,
    originalPrice: 260,
    discount: { amount: 0, percentage: 20 },
    rating: 3.5,
    category: "Jeans",
    style: "Casual",
  },
  {
    id: 3,
    title: "Checkered Shirt",
    srcUrl: "/images/pic3.png",
    price: 180,
    discount: { amount: 0, percentage: 0 },
    rating: 4.5,
    category: "Shirts",
    style: "Casual",
  },
  {
    id: 4,
    title: "Sleeve Striped T-shirt",
    srcUrl: "/images/pic4.png",
    price: 130,
    originalPrice: 160,
    discount: { amount: 0, percentage: 30 },
    rating: 4.5,
    category: "T-shirts",
    style: "Casual",
  },
  {
    id: 5,
    title: "Vertical Striped Shirt",
    srcUrl: "/images/pic5.png",
    price: 212,
    originalPrice: 232,
    discount: { amount: 0, percentage: 20 },
    rating: 5,
    category: "Shirts",
    style: "Formal",
  },
  {
    id: 6,
    title: "Courage Graphic T-shirt",
    srcUrl: "/images/pic6.png",
    price: 145,
    discount: { amount: 0, percentage: 0 },
    rating: 4,
    category: "T-shirts",
    style: "Casual",
  },
  {
    id: 7,
    title: "Loose Fit Bermuda Shorts",
    srcUrl: "/images/pic7.png",
    price: 80,
    discount: { amount: 0, percentage: 0 },
    rating: 3,
    category: "Shorts",
    style: "Gym",
  },
  {
    id: 8,
    title: "Faded Skinny Jeans",
    srcUrl: "/images/pic8.png",
    price: 210,
    discount: { amount: 0, percentage: 0 },
    rating: 4.5,
    category: "Jeans",
    style: "Casual",
  },
  {
    id: 9,
    title: "One Life Graphic T-shirt",
    srcUrl: "/images/pic9.png",
    gallery: ["/images/pic9.png", "/images/pic10.png", "/images/pic11.png"],
    price: 260,
    originalPrice: 300,
    discount: { amount: 0, percentage: 40 },
    rating: 4.5,
    category: "T-shirts",
    style: "Casual",
  },
  {
    id: 10,
    title: "Polo with Contrast Trims",
    srcUrl: "/images/pic12.png",
    price: 212,
    originalPrice: 242,
    discount: { amount: 0, percentage: 20 },
    rating: 4,
    category: "Shirts",
    style: "Formal",
  },
  {
    id: 11,
    title: "Gradient Graphic T-shirt",
    srcUrl: "/images/pic13.png",
    price: 145,
    discount: { amount: 0, percentage: 0 },
    rating: 3.5,
    category: "T-shirts",
    style: "Party",
  },
  {
    id: 12,
    title: "Polo with Tipping Details",
    srcUrl: "/images/pic14.png",
    price: 180,
    discount: { amount: 0, percentage: 0 },
    rating: 4.5,
    category: "Shirts",
    style: "Formal",
  },
  {
    id: 13,
    title: "Black Striped T-shirt",
    srcUrl: "/images/pic15.png",
    price: 120,
    originalPrice: 150,
    discount: { amount: 0, percentage: 30 },
    rating: 5,
    category: "T-shirts",
    style: "Casual",
  },
];

const byIds = (ids: number[]) => ids.map((id) => allProducts.find((p) => p.id === id)!);

export const newArrivalsData: Product[] = byIds([1, 2, 3, 4]);
export const topSellingData: Product[] = byIds([5, 6, 7, 8]);
export const relatedProductData: Product[] = byIds([10, 11, 12, 13]);

export const CATALOG_SIZE = 100;

/** Small seeded random generator so the server and browser build the same catalog. */
const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/**
 * Mock of the products table: the 13 Figma products first, then the same clothes
 * shuffled again and again with new ids until the shop has CATALOG_SIZE items.
 */
const buildCatalog = (): Product[] => {
  const random = seeded(2026);
  const result = [...allProducts];
  while (result.length < CATALOG_SIZE) {
    const round = [...allProducts];
    for (let i = round.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [round[i], round[j]] = [round[j], round[i]];
    }
    for (const base of round) {
      if (result.length >= CATALOG_SIZE) break;
      result.push({ ...base, id: result.length + 1 });
    }
  }
  return result;
};

export const catalog: Product[] = buildCatalog();

export const getProduct = (id: number) => catalog.find((p) => p.id === id);
