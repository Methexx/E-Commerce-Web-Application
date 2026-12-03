package com.methum.shopco.dto.catalog;

import java.math.BigDecimal;
import java.util.List;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class FiltersResponse {

    private final List<String> categories;
    private final List<String> styles;
    private final List<ColorResponse> colors;
    private final List<String> sizes;
    private final BigDecimal minPrice;
    private final BigDecimal maxPrice;

    @Getter
    @Builder
    public static class ColorResponse {
        private final String name;
        private final String hex;
    }
}
