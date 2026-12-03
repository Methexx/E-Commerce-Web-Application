"use client";

import React, { useEffect, useMemo, useState } from "react";
import { FiSliders } from "react-icons/fi";
import { Button } from "@/app/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import ReviewCard from "@/app/components/common/ReviewCard";
import Rating from "@/app/components/ui/Rating";
import { cn } from "@/lib/utils";
import { productReviewsData } from "@/data/productReviews";
import { Review } from "@/app/types/review.types";

const INITIAL_VISIBLE = 6;
const LOAD_STEP = 4;
const BASE_COUNT = 451;

type Sort = "latest" | "most-relevant" | "oldest";

const storageKey = (productId: number) => `shopco-reviews-${productId}`;

const readSaved = (productId: number): Review[] => {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey(productId)) ?? "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

const sorters: Record<Sort, (a: Review, b: Review) => number> = {
  latest: (a, b) => Date.parse(b.date) - Date.parse(a.date) || b.id - a.id,
  oldest: (a, b) => Date.parse(a.date) - Date.parse(b.date) || a.id - b.id,
  "most-relevant": (a, b) => b.rating - a.rating || Date.parse(b.date) - Date.parse(a.date),
};

type FormErrors = Partial<Record<"name" | "rating" | "comment", string>>;

const validate = (name: string, rating: number, comment: string): FormErrors => {
  const errors: FormErrors = {};
  if (!name.trim()) errors.name = "Please enter your name.";
  else if (name.trim().length > 60) errors.name = "Name must be 60 characters or fewer.";
  if (rating < 1) errors.rating = "Please choose a star rating.";
  if (!comment.trim()) errors.comment = "Please write your review.";
  else if (comment.trim().length > 500) errors.comment = "Review must be 500 characters or fewer.";
  return errors;
};

const ReviewsContent = ({ productId }: { productId: number }) => {
  const [added, setAdded] = useState<Review[]>([]);
  const [sort, setSort] = useState<Sort>("latest");
  const [ratingFilter, setRatingFilter] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [visible, setVisible] = useState(INITIAL_VISIBLE);
  const [formOpen, setFormOpen] = useState(false);
  const [name, setName] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setAdded(readSaved(productId)), 0);
    return () => window.clearTimeout(timer);
  }, [productId]);

  const list = useMemo(() => {
    const all = [...added, ...productReviewsData];
    const filtered = ratingFilter ? all.filter((r) => Math.round(r.rating) === ratingFilter) : all;
    return [...filtered].sort(sorters[sort]);
  }, [added, sort, ratingFilter]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(name, rating, comment);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const review: Review = {
      id: Date.now(),
      user: name.trim(),
      content: `"${comment.trim()}"`,
      rating,
      date: new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
    };
    const next = [review, ...added];
    setAdded(next);
    try {
      localStorage.setItem(storageKey(productId), JSON.stringify(next));
    } catch {
      // Reviews then live in memory only.
    }
    setName("");
    setRating(0);
    setComment("");
    setFormOpen(false);
    setSort("latest");
    setRatingFilter(0);
    setNotice("Thanks! Your review has been added.");
  };

  const shown = list.slice(0, visible);

  return (
    <section>
      <div className="flex items-center justify-between flex-col sm:flex-row mb-5 sm:mb-6">
        <div className="flex items-center mb-4 sm:mb-0">
          <h3 className="text-xl sm:text-2xl font-bold text-black mr-2">All Reviews</h3>
          <span className="text-sm sm:text-base text-text-muted">
            ({BASE_COUNT + added.length})
          </span>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            aria-label="Filter reviews"
            aria-expanded={showFilters}
            onClick={() => setShowFilters((open) => !open)}
            className={cn(
              "flex shrink-0 items-center justify-center h-12 w-12 rounded-full text-black transition-colors",
              showFilters || ratingFilter ? "bg-black text-white" : "bg-surface-light",
            )}
          >
            <FiSliders className="text-xl" />
          </button>
          <Select value={sort} onValueChange={(value) => setSort(value as Sort)}>
            <SelectTrigger
              aria-label="Sort reviews"
              className="min-w-[120px] font-medium text-xs sm:text-base px-4 py-3 sm:px-5 sm:py-4 text-black bg-surface-light border-none rounded-full h-12 shadow-none"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="latest">Latest</SelectItem>
              <SelectItem value="most-relevant">Most Relevant</SelectItem>
              <SelectItem value="oldest">Oldest</SelectItem>
            </SelectContent>
          </Select>
          <Button
            type="button"
            onClick={() => {
              setFormOpen((open) => !open);
              setNotice("");
            }}
            className="sm:min-w-[166px] px-4 py-3 sm:px-5 sm:py-4 rounded-full bg-black font-medium text-xs sm:text-base h-12"
          >
            {formOpen ? "Cancel" : "Write a Review"}
          </Button>
        </div>
      </div>

      {showFilters && (
        <div
          className="flex flex-wrap items-center gap-2 mb-5"
          role="group"
          aria-label="Filter by rating"
        >
          {[0, 5, 4, 3, 2, 1].map((star) => (
            <button
              key={star}
              type="button"
              aria-pressed={ratingFilter === star}
              onClick={() => {
                setRatingFilter(star);
                setVisible(INITIAL_VISIBLE);
              }}
              className={cn(
                "px-4 py-2 rounded-full text-sm",
                ratingFilter === star
                  ? "bg-black text-white font-medium"
                  : "bg-surface-light text-black/60",
              )}
            >
              {star === 0 ? "All" : `${star} ${star === 1 ? "star" : "stars"}`}
            </button>
          ))}
        </div>
      )}

      {formOpen && (
        <form
          onSubmit={submit}
          noValidate
          className="border border-black/10 rounded-[20px] p-5 sm:p-6 mb-5 sm:mb-6 space-y-4"
        >
          <h4 className="text-lg sm:text-xl font-bold text-black">Write a Review</h4>
          <div>
            <label htmlFor="review-name" className="block text-sm text-black/60 mb-2">
              Your name
            </label>
            <input
              id="review-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={60}
              aria-invalid={!!errors.name}
              className="w-full bg-surface-light rounded-full px-5 py-3 outline-none"
              placeholder="e.g. Jamie R."
            />
            {errors.name && <p className="text-discount text-sm mt-1">{errors.name}</p>}
          </div>
          <div>
            <span className="block text-sm text-black/60 mb-1">Your rating</span>
            <Rating
              initialValue={rating}
              onClick={(value) => setRating(value)}
              allowFraction={false}
              SVGclassName="inline-block"
              size={28}
            />
            {errors.rating && <p className="text-discount text-sm mt-1">{errors.rating}</p>}
          </div>
          <div>
            <label htmlFor="review-comment" className="block text-sm text-black/60 mb-2">
              Your review
            </label>
            <textarea
              id="review-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              maxLength={500}
              rows={4}
              aria-invalid={!!errors.comment}
              className="w-full bg-surface-light rounded-[20px] px-5 py-3 outline-none resize-none"
              placeholder="Tell others what you think about this t-shirt"
            />
            <div className="flex justify-between text-sm mt-1">
              <span className="text-discount">{errors.comment}</span>
              <span className="text-black/40">{comment.length}/500</span>
            </div>
          </div>
          <Button type="submit" className="bg-black rounded-full h-12 px-8 font-medium">
            Submit Review
          </Button>
        </form>
      )}

      {notice && (
        <p role="status" className="text-success text-sm font-medium mb-4">
          {notice}
        </p>
      )}

      {shown.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5 sm:mb-9">
          {shown.map((review) => (
            <ReviewCard key={review.id} data={review} isAction isDate />
          ))}
        </div>
      ) : (
        <p className="text-black/60 text-center py-10">No reviews with this rating yet.</p>
      )}

      {visible < list.length && (
        <div className="w-full px-4 sm:px-0 text-center">
          <button
            type="button"
            onClick={() => setVisible((count) => count + LOAD_STEP)}
            className="inline-block w-[230px] px-11 py-4 border rounded-full hover:bg-black hover:text-white text-black transition-all font-medium text-sm sm:text-base border-black/10"
          >
            Load More Reviews
          </button>
        </div>
      )}
    </section>
  );
};

export default ReviewsContent;
