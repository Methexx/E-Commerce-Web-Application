package com.methum.shopco.controller;

import com.methum.shopco.dto.review.CreateReviewRequest;
import com.methum.shopco.dto.review.ReviewPageResponse;
import com.methum.shopco.dto.review.ReviewResponse;
import com.methum.shopco.entity.Testimonial;
import com.methum.shopco.repository.TestimonialRepository;
import com.methum.shopco.service.CurrentUserResolver;
import com.methum.shopco.service.ReviewService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;
    private final TestimonialRepository testimonials;
    private final CurrentUserResolver currentUser;

    @GetMapping("/api/products/{id}/reviews")
    public ReviewPageResponse list(
            @PathVariable Long id,
            @RequestParam(defaultValue = "latest") String sort,
            @RequestParam(defaultValue = "0") int rating,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "6") int limit) {
        return reviewService.list(id, sort, rating, page, limit);
    }

    /** Open to guests; the review is linked to the account when the visitor is signed in. */
    @PostMapping("/api/products/{id}/reviews")
    @ResponseStatus(HttpStatus.CREATED)
    public ReviewResponse create(
            @PathVariable Long id, @Valid @RequestBody CreateReviewRequest request, HttpServletRequest http) {
        return reviewService.create(id, request, currentUser.userId(http).orElse(null));
    }

    /** Quotes for the "Our happy customers" carousel on the home page. */
    @GetMapping("/api/testimonials")
    public List<ReviewResponse> testimonials() {
        return testimonials.findAllByOrderByIdAsc().stream().map(ReviewResponse::from).toList();
    }
}
