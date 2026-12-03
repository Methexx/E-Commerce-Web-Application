import { Review } from "@/app/types/review.types";

/** Reviews shown on the product details page (mock of GET /api/products/{id}/reviews). */
export const productReviewsData: Review[] = [
  {
    id: 1,
    user: "Samantha D.",
    content:
      '"I absolutely love this t-shirt! The design is unique and the fabric feels so comfortable. As a fellow designer, I appreciate the attention to detail. It\'s become my favorite go-to shirt."',
    rating: 4.5,
    date: "August 14, 2023",
  },
  {
    id: 2,
    user: "Alex M.",
    content:
      '"The t-shirt exceeded my expectations! The colors are vibrant and the print quality is top-notch. Being a UI/UX designer myself, I\'m quite picky about aesthetics, and this t-shirt definitely gets a thumbs up from me."',
    rating: 4,
    date: "August 15, 2023",
  },
  {
    id: 3,
    user: "Ethan R.",
    content:
      '"This t-shirt is a must-have for anyone who appreciates good design. The minimalistic yet stylish pattern caught my eye, and the fit is perfect. I can see the designer\'s touch in every aspect of this shirt."',
    rating: 3.5,
    date: "August 16, 2023",
  },
  {
    id: 4,
    user: "Olivia P.",
    content:
      '"As a UI/UX enthusiast, I value simplicity and functionality. This t-shirt not only represents those principles but also feels great to wear. It\'s evident that the designer poured their creativity into making this t-shirt stand out."',
    rating: 4,
    date: "August 17, 2023",
  },
  {
    id: 5,
    user: "Liam K.",
    content:
      "\"This t-shirt is a fusion of comfort and creativity. The fabric is soft, and the design speaks volumes about the designer's skill. It's like wearing a piece of art that reflects my passion for both design and fashion.\"",
    rating: 4,
    date: "August 18, 2023",
  },
  {
    id: 6,
    user: "Ava H.",
    content:
      "\"I'm not just wearing a t-shirt; I'm wearing a piece of design philosophy. The intricate details and thoughtful layout of the design make this shirt a conversation starter.\"",
    rating: 4.5,
    date: "August 19, 2023",
  },
  {
    id: 7,
    user: "Mason T.",
    content:
      '"The fit is spot on and the fabric holds up well after several washes. Great everyday t-shirt."',
    rating: 4,
    date: "August 20, 2023",
  },
  {
    id: 8,
    user: "Chloe W.",
    content:
      '"Gets compliments every time I wear it. The print is sharp and the colour matches the photos."',
    rating: 5,
    date: "August 21, 2023",
  },
  {
    id: 9,
    user: "Noah B.",
    content:
      '"Nice design, though I would size up. The fabric is a little thinner than I expected."',
    rating: 3,
    date: "August 22, 2023",
  },
  {
    id: 10,
    user: "Mia S.",
    content: '"Soft, comfortable and stylish. I bought a second one in another colour."',
    rating: 4.5,
    date: "August 23, 2023",
  },
  {
    id: 11,
    user: "Lucas G.",
    content: '"Good quality for the price and delivery was quick. Would recommend."',
    rating: 4,
    date: "August 24, 2023",
  },
  {
    id: 12,
    user: "Zoe F.",
    content:
      '"Absolutely love it. The cut is relaxed without looking baggy, and it goes with everything."',
    rating: 5,
    date: "August 25, 2023",
  },
];
