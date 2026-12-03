export type Product = {
  id: number;
  name: string;
  price: number;
  originalPrice?: number;
  discount: number;
  category: string;
  style: string;
  image: string;
  rating: number;
};
const names = [
  "T-shirt with Tape Details",
  "Skinny Fit Jeans",
  "Checkered Shirt",
  "Sleeve Striped T-shirt",
  "Vertical Striped Shirt",
  "Courage Graphic T-shirt",
  "Loose Fit Bermuda Shorts",
  "Faded Skinny Jeans",
  "One Life Graphic T-shirt",
  "Gradient Graphic T-shirt",
  "Polo with Tipping Details",
  "Black Striped T-shirt",
];
const prices = [120, 240, 180, 130, 212, 145, 80, 210, 260, 145, 180, 120];
export const products: Product[] = names.map((name, i) => ({
  id: i + 1,
  name,
  price: prices[i],
  originalPrice: [
    undefined,
    260,
    undefined,
    160,
    232,
    undefined,
    undefined,
    undefined,
    300,
    undefined,
    undefined,
    150,
  ][i],
  discount: [0, 20, 0, 30, 20, 0, 0, 0, 13, 0, 0, 10][i],
  category: [
    "T-shirts",
    "Jeans",
    "Shirts",
    "T-shirts",
    "Shirts",
    "T-shirts",
    "Shorts",
    "Jeans",
    "T-shirts",
    "T-shirts",
    "Shirts",
    "T-shirts",
  ][i],
  style: [
    "Casual",
    "Casual",
    "Casual",
    "Casual",
    "Formal",
    "Casual",
    "Gym",
    "Casual",
    "Casual",
    "Party",
    "Formal",
    "Casual",
  ][i],
  image: "/images/placeholder.svg",
  rating: [4.5, 3.5, 4.5, 4.5, 5, 4, 3, 4.5, 4.5, 3.5, 4.5, 5][i],
}));
export const salePrice = (p: Product) => p.price;
export const money = (value: number) => `$${value.toFixed(2).replace(/\.00$/, "")}`;
