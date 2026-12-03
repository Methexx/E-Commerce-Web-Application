package com.methum.shopco.dto.review;

import com.methum.shopco.entity.Review;
import com.methum.shopco.entity.Testimonial;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import lombok.Builder;
import lombok.Getter;

/** Field names follow the storefront's existing Review type. */
@Getter
@Builder
public class ReviewResponse {

    private static final DateTimeFormatter DATE =
            DateTimeFormatter.ofPattern("MMMM d, yyyy", Locale.US).withZone(ZoneOffset.UTC);

    private final Long id;
    private final String user;
    private final String content;
    private final BigDecimal rating;
    /** Formatted like "August 14, 2023". */
    private final String date;

    public static ReviewResponse from(Review review) {
        return ReviewResponse.builder()
                .id(review.getId())
                .user(review.getAuthorName())
                .content(quoted(review.getComment()))
                .rating(review.getRating())
                .date(format(review.getCreatedAt()))
                .build();
    }

    public static ReviewResponse from(Testimonial testimonial) {
        return ReviewResponse.builder()
                .id(testimonial.getId())
                .user(testimonial.getAuthorName())
                .content(quoted(testimonial.getContent()))
                .rating(testimonial.getRating())
                .date(format(testimonial.getCreatedAt()))
                .build();
    }

    /** The storefront shows reviews wrapped in quotation marks. */
    private static String quoted(String text) {
        return text.startsWith("\"") ? text : "\"" + text + "\"";
    }

    private static String format(Instant instant) {
        return DATE.format(instant);
    }
}
