package com.methum.shopco.dto.cart;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.math.BigDecimal;
import java.util.List;
import lombok.Builder;
import lombok.Getter;

/** The whole cart with prices worked out by the server, as in Docs/API.md. */
@Getter
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class CartResponse {

    /** Null while the visitor has not added anything yet. */
    private final String id;

    private final List<Line> items;
    private final int totalQuantities;
    private final String promoCode;
    private final int promoPercent;
    /** The discount actually applied: the welcome offer or the promo code, whichever is higher. */
    private final int discountPercent;
    /** "welcome", "promo" or null when nothing is discounted. */
    private final String discountSource;
    private final BigDecimal subtotal;
    private final BigDecimal discount;
    private final BigDecimal deliveryFee;
    private final BigDecimal total;

    @Getter
    @Builder
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public static class Line {
        private final Long id;
        private final Long productId;
        private final String name;
        private final String srcUrl;
        private final BigDecimal price;
        private final BigDecimal originalPrice;
        private final int discountPercent;
        private final String size;
        private final String color;
        private final int quantity;
        private final BigDecimal lineTotal;
    }
}
