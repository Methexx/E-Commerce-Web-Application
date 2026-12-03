export type Discount = {
  amount: number;
  percentage: number;
};

export type ProductCategory = "T-shirts" | "Shirts" | "Shorts" | "Hoodie" | "Jeans";
export type DressStyleName = "Casual" | "Formal" | "Party" | "Gym";

export type Product = {
  id: number;
  title: string;
  srcUrl: string;
  gallery?: string[];
  /** Current selling price, as shown on the Figma cards. */
  price: number;
  /** Struck-through price, only present when the product is discounted. */
  originalPrice?: number;
  discount: Discount;
  rating: number;
  category: ProductCategory;
  style: DressStyleName;
};
