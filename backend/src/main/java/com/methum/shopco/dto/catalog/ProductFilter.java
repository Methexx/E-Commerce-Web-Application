package com.methum.shopco.dto.catalog;

import java.math.BigDecimal;
import java.util.List;
import lombok.Builder;
import lombok.Getter;

/** Everything the shop page can narrow the product list by. */
@Getter
@Builder
public class ProductFilter {

    private final String search;
    private final String category;
    private final String style;
    private final List<String> colors;
    private final List<String> sizes;
    private final BigDecimal minPrice;
    private final BigDecimal maxPrice;
    private final boolean onSale;
}
