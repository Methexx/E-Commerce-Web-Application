"use client";

import React from "react";
import { Rating as SimpleRating, RatingProps } from "react-simple-star-rating";

const Rating = (props: RatingProps) => {
  return <SimpleRating fillColor="var(--color-rating)" {...props} />;
};

export default Rating;
