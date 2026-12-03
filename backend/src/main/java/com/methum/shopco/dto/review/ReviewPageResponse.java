package com.methum.shopco.dto.review;

import java.util.List;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ReviewPageResponse {

    private final List<ReviewResponse> items;
    /** Reviews matching the current rating filter. */
    private final long totalItems;
    /** The "(451)" shown next to "All Reviews": every review of the product, whatever the filter. */
    private final long displayCount;
}
