package com.methum.shopco.dto.catalog;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.methum.shopco.entity.Product;
import com.methum.shopco.entity.ProductImage;
import java.math.BigDecimal;
import java.util.List;
import lombok.Builder;
import lombok.Getter;

/** Field names follow the storefront's existing Product type so no component has to change. */
@Getter
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ProductResponse {

    private final Long id;
    private final String title;
    private final String description;
    private final String srcUrl;
    /** Only present when the product has more than one photo. */
    private final List<String> gallery;
    private final BigDecimal price;
    private final BigDecimal originalPrice;
    private final Discount discount;
    private final BigDecimal rating;
    private final String category;
    private final String style;

    @Getter
    @Builder
    public static class Discount {
        private final int amount;
        private final int percentage;
    }

    public static ProductResponse from(Product product) {
        List<String> urls = product.getImages().stream().map(ProductImage::getUrl).toList();
        return ProductResponse.builder()
                .id(product.getId())
                .title(product.getName())
                .description(product.getDescription())
                .srcUrl(urls.isEmpty() ? null : urls.get(0))
                .gallery(urls.size() > 1 ? urls : null)
                .price(product.getPrice())
                .originalPrice(product.getOriginalPrice())
                .discount(Discount.builder().amount(0).percentage(product.getDiscountPercent()).build())
                .rating(product.getRating())
                .category(product.getCategory())
                .style(product.getDressStyle())
                .build();
    }
}
