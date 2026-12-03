package com.methum.shopco.dto.catalog;

import java.util.List;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ProductPageResponse {

    private final List<ProductResponse> items;
    /** Zero based, as documented in Docs/API.md. */
    private final int page;
    private final int limit;
    private final long totalItems;
    private final int totalPages;
}
