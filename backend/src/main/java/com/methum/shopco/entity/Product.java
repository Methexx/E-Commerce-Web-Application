package com.methum.shopco.entity;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.BatchSize;

@Entity
@Table(
        name = "products",
        indexes = {
            @Index(name = "idx_products_category", columnList = "category"),
            @Index(name = "idx_products_dress_style", columnList = "dress_style"),
            @Index(name = "idx_products_price", columnList = "price")
        })
@Getter
@Setter
@NoArgsConstructor
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, length = 1000)
    private String description;

    /** The price the customer pays today (already includes any discount). */
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    /** The struck-through price, only set while the product is discounted. */
    @Column(name = "original_price", precision = 10, scale = 2)
    private BigDecimal originalPrice;

    @Column(name = "discount_percent", nullable = false)
    private int discountPercent;

    @Column(nullable = false, precision = 2, scale = 1)
    private BigDecimal rating;

    /** Display name such as "T-shirts" (the storefront shows these as they are). */
    @Column(nullable = false, length = 30)
    private String category;

    @Column(name = "dress_style", nullable = false, length = 30)
    private String dressStyle;

    @Column(name = "sold_count", nullable = false)
    private int soldCount;

    @Column(nullable = false)
    private int stock;

    /** Curated home page blocks: NEW_ARRIVAL, TOP_SELLING or RELATED. */
    @Column(name = "home_section", length = 20)
    private String homeSection;

    @Column(name = "home_position")
    private Integer homePosition;

    /** The original hand-picked products that feed the "View All" shuffle. */
    @Column(nullable = false)
    private boolean curated;

    /** Reviews counted before the first stored one, so the page keeps showing the same total. */
    @Column(name = "legacy_review_count", nullable = false)
    private int legacyReviewCount;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("sortOrder ASC")
    @BatchSize(size = 50)
    private List<ProductImage> images = new ArrayList<>();

    @PrePersist
    void onCreate() {
        if (createdAt == null) createdAt = Instant.now();
    }
}
