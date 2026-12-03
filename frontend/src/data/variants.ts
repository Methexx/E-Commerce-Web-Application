export type Color = {
  name: string;
  hex: string;
};

/** Filter colours from the Figma, in display order (5 per row). */
export const colorPalette: Color[] = [
  { name: "Green", hex: "#00C12B" },
  { name: "Red", hex: "#F50606" },
  { name: "Yellow", hex: "#F5DD06" },
  { name: "Orange", hex: "#F57906" },
  { name: "Cyan", hex: "#06CAF5" },
  { name: "Blue", hex: "#063AF5" },
  { name: "Purple", hex: "#7D06F5" },
  { name: "Pink", hex: "#F506A4" },
  { name: "White", hex: "#FFFFFF" },
  { name: "Black", hex: "#000000" },
];

export const sizeOptions = [
  "XX-Small",
  "X-Small",
  "Small",
  "Medium",
  "Large",
  "X-Large",
  "XX-Large",
  "3X-Large",
  "4X-Large",
];

/** Mock of product_variants until the backend is connected. */
export const getColors = (productId: number): Color[] =>
  [0, 3, 7].map((offset) => colorPalette[(productId * 3 + offset) % colorPalette.length]);

export const getSizes = (productId: number): string[] =>
  sizeOptions.filter((_, index) => (index + productId) % 2 === 0);
