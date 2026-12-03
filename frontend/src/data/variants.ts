export type Color = {
  name: string;
  hex: string;
};

/** Mock of product_variants until the backend is connected. */
export const colorPalette: Color[] = [
  { name: "Black", hex: "#000000" },
  { name: "White", hex: "#FFFFFF" },
  { name: "Brown", hex: "#4F4631" },
  { name: "Green", hex: "#314F4A" },
  { name: "Blue", hex: "#31344F" },
  { name: "Red", hex: "#F50606" },
];

export const sizeOptions = ["Small", "Medium", "Large", "X-Large"];

export const getColors = (productId: number): Color[] =>
  [0, 1, 3].map((offset) => colorPalette[(productId + offset) % colorPalette.length]);

export const getSizes = (productId: number): string[] =>
  sizeOptions.filter((_, index) => (index + productId) % 4 !== 0);
