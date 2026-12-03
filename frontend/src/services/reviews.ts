import { Review } from "@/app/types/review.types";
import { apiFetch } from "./api";

export type ReviewSort = "latest" | "most-relevant" | "oldest";

export type ReviewPage = {
  items: Review[];
  /** Reviews matching the current rating filter. */
  totalItems: number;
  /** The number shown next to "All Reviews". */
  displayCount: number;
};

export const getReviews = (
  productId: number,
  { sort, rating, limit }: { sort: ReviewSort; rating: number; limit: number },
) =>
  apiFetch<ReviewPage>(
    `/products/${productId}/reviews?sort=${sort}&rating=${rating}&limit=${limit}`,
  );

export const createReview = (
  productId: number,
  review: { authorName: string; rating: number; comment: string },
) => apiFetch<Review>(`/products/${productId}/reviews`, { method: "POST", body: review });
