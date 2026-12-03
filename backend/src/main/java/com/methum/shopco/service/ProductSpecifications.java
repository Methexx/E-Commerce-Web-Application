package com.methum.shopco.service;

import com.methum.shopco.dto.catalog.ProductFilter;
import com.methum.shopco.entity.Product;
import com.methum.shopco.entity.ProductVariant;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import java.util.ArrayList;
import java.util.List;
import org.springframework.data.jpa.domain.Specification;

/** Builds the product query for the shop filters. Colours and sizes each match independently. */
public final class ProductSpecifications {

    private ProductSpecifications() {}

    public static Specification<Product> from(ProductFilter filter) {
        return (root, query, cb) -> {
            List<Predicate> all = new ArrayList<>();

            if (filter.getSearch() != null && !filter.getSearch().isBlank()) {
                String pattern = "%" + filter.getSearch().trim().toLowerCase() + "%";
                all.add(cb.like(cb.lower(root.get("name")), pattern));
            }
            if (filter.getCategory() != null && !filter.getCategory().isBlank()) {
                all.add(cb.equal(root.get("category"), filter.getCategory()));
            }
            if (filter.getStyle() != null && !filter.getStyle().isBlank()) {
                all.add(cb.equal(root.get("dressStyle"), filter.getStyle()));
            }
            if (filter.isOnSale()) {
                all.add(cb.greaterThan(root.<Integer>get("discountPercent"), 0));
            }
            if (filter.getMinPrice() != null) {
                all.add(cb.greaterThanOrEqualTo(root.get("price"), filter.getMinPrice()));
            }
            if (filter.getMaxPrice() != null) {
                all.add(cb.lessThanOrEqualTo(root.get("price"), filter.getMaxPrice()));
            }
            if (filter.getColors() != null && !filter.getColors().isEmpty()) {
                all.add(hasVariant(root, query.subquery(Long.class), cb, "colorName", filter.getColors()));
            }
            if (filter.getSizes() != null && !filter.getSizes().isEmpty()) {
                all.add(hasVariant(root, query.subquery(Long.class), cb, "size", filter.getSizes()));
            }
            return cb.and(all.toArray(new Predicate[0]));
        };
    }

    private static Predicate hasVariant(
            Root<Product> product,
            Subquery<Long> sub,
            jakarta.persistence.criteria.CriteriaBuilder cb,
            String attribute,
            List<String> values) {
        Root<ProductVariant> variant = sub.from(ProductVariant.class);
        sub.select(variant.<Long>get("id"))
                .where(cb.equal(variant.get("product"), product), variant.get(attribute).in(values));
        return cb.exists(sub);
    }
}
