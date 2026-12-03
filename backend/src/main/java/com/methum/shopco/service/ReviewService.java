package com.methum.shopco.service;

import com.methum.shopco.dto.review.CreateReviewRequest;
import com.methum.shopco.dto.review.ReviewPageResponse;
import com.methum.shopco.dto.review.ReviewResponse;
import com.methum.shopco.entity.Product;
import com.methum.shopco.entity.Review;
import com.methum.shopco.exception.ApiException;
import com.methum.shopco.repository.ProductRepository;
import com.methum.shopco.repository.ReviewRepository;
import java.math.BigDecimal;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private static final BigDecimal HALF = new BigDecimal("0.5");

    private final ReviewRepository reviews;
    private final ProductRepository products;

    /**
     * @param ratingFilter 0 for all, or 1-5 to show reviews that round to that many stars
     * @param sort latest, oldest or most-relevant (best rated first)
     */
    @Transactional(readOnly = true)
    public ReviewPageResponse list(Long productId, String sort, int ratingFilter, int page, int limit) {
        Product product = findProduct(productId);
        Specification<Review> spec = (root, query, cb) -> cb.equal(root.get("product"), product);
        if (ratingFilter >= 1 && ratingFilter <= 5) {
            BigDecimal low = BigDecimal.valueOf(ratingFilter).subtract(HALF);
            BigDecimal high = BigDecimal.valueOf(ratingFilter).add(HALF);
            spec = spec.and((root, query, cb) -> cb.and(
                    cb.greaterThanOrEqualTo(root.<BigDecimal>get("rating"), low),
                    cb.lessThan(root.<BigDecimal>get("rating"), high)));
        }

        Page<Review> result = reviews.findAll(
                spec, PageRequest.of(Math.max(page, 0), Math.min(Math.max(limit, 1), 50), sortFor(sort)));
        return ReviewPageResponse.builder()
                .items(result.getContent().stream().map(ReviewResponse::from).toList())
                .totalItems(result.getTotalElements())
                .displayCount(displayCount(product))
                .build();
    }

    @Transactional
    public ReviewResponse create(Long productId, CreateReviewRequest request, Long userId) {
        Product product = findProduct(productId);
        Review review = new Review();
        review.setProduct(product);
        review.setUserId(userId);
        review.setAuthorName(request.getAuthorName().trim());
        review.setRating(request.getRating());
        review.setComment(request.getComment().trim());
        return ReviewResponse.from(reviews.save(review));
    }

    private long displayCount(Product product) {
        return product.getLegacyReviewCount() + reviews.countByProductId(product.getId());
    }

    private Product findProduct(Long id) {
        return products.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found."));
    }

    private static Sort sortFor(String sort) {
        Sort latest = Sort.by(Sort.Direction.DESC, "createdAt").and(Sort.by(Sort.Direction.DESC, "id"));
        if (sort == null) return latest;
        return switch (sort) {
            case "oldest" -> Sort.by(Sort.Direction.ASC, "createdAt").and(Sort.by(Sort.Direction.ASC, "id"));
            case "most-relevant" -> Sort.by(Sort.Direction.DESC, "rating")
                    .and(Sort.by(Sort.Direction.DESC, "createdAt"))
                    .and(Sort.by(Sort.Direction.DESC, "id"));
            default -> latest;
        };
    }

}
