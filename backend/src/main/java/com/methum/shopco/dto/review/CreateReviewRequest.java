package com.methum.shopco.dto.review;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class CreateReviewRequest {

    @NotBlank(message = "Please enter your name.")
    @Size(max = 60, message = "Name must be 60 characters or fewer.")
    private String authorName;

    @NotNull(message = "Please choose a star rating.")
    @DecimalMin(value = "1", message = "Rating must be at least 1.")
    @DecimalMax(value = "5", message = "Rating must be at most 5.")
    private BigDecimal rating;

    @NotBlank(message = "Please write your review.")
    @Size(max = 500, message = "Review must be 500 characters or fewer.")
    private String comment;
}
