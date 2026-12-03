package com.methum.shopco.service;

import com.methum.shopco.dto.catalog.FiltersResponse;
import com.methum.shopco.dto.catalog.ProductFilter;
import com.methum.shopco.dto.catalog.ProductPageResponse;
import com.methum.shopco.dto.catalog.ProductResponse;
import com.methum.shopco.entity.Product;
import com.methum.shopco.exception.ApiException;
import com.methum.shopco.repository.ColorOptionRepository;
import com.methum.shopco.repository.ProductRepository;
import com.methum.shopco.repository.SizeOptionRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProductService {

    public static final int MAX_LIMIT = 50;
    public static final List<String> CATEGORIES = List.of("T-shirts", "Shorts", "Shirts", "Hoodie", "Jeans");
    public static final List<String> STYLES = List.of("Casual", "Formal", "Party", "Gym");

    private final ProductRepository products;
    private final ColorOptionRepository colors;
    private final SizeOptionRepository sizes;

    public ProductPageResponse list(ProductFilter filter, String sort, int page, int limit) {
        int safeLimit = Math.min(Math.max(limit, 1), MAX_LIMIT);
        int safePage = Math.max(page, 0);
        Page<Product> result =
                products.findAll(ProductSpecifications.from(filter), PageRequest.of(safePage, safeLimit, sortFor(sort)));
        return ProductPageResponse.builder()
                .items(result.getContent().stream().map(ProductResponse::from).toList())
                .page(result.getNumber())
                .limit(safeLimit)
                .totalItems(result.getTotalElements())
                .totalPages(Math.max(1, result.getTotalPages()))
                .build();
    }

    public ProductResponse get(Long id) {
        return ProductResponse.from(find(id));
    }

    public List<ProductResponse> newArrivals() {
        return section("NEW_ARRIVAL");
    }

    public List<ProductResponse> topSelling() {
        return section("TOP_SELLING");
    }

    /** The hand-picked "you might also like" row. Fails with 404 when the product does not exist. */
    public List<ProductResponse> related(Long productId) {
        find(productId);
        return section("RELATED");
    }

    /** The original hand-picked products, used by the "View All" shuffle on the home page. */
    public List<ProductResponse> curated() {
        return products.findByCuratedTrueOrderById().stream().map(ProductResponse::from).toList();
    }

    public FiltersResponse filters() {
        return FiltersResponse.builder()
                .categories(CATEGORIES)
                .styles(STYLES)
                .colors(colors.findAllByOrderBySortOrder().stream()
                        .map(c -> FiltersResponse.ColorResponse.builder()
                                .name(c.getName())
                                .hex(c.getHex())
                                .build())
                        .toList())
                .sizes(sizes.findAllByOrderBySortOrder().stream().map(s -> s.getName()).toList())
                .minPrice(products.findMinPrice())
                .maxPrice(products.findMaxPrice())
                .build();
    }

    Product find(Long id) {
        return products.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found."));
    }

    private List<ProductResponse> section(String name) {
        return products.findByHomeSectionOrderByHomePosition(name).stream()
                .map(ProductResponse::from)
                .toList();
    }

    /** popular = best rated, newest = highest id; ties fall back to the lowest id so pages are stable. */
    private static Sort sortFor(String sort) {
        Sort byId = Sort.by(Sort.Direction.ASC, "id");
        if (sort == null) sort = "popular";
        return switch (sort) {
            case "newest" -> Sort.by(Sort.Direction.DESC, "id");
            case "price_asc" -> Sort.by(Sort.Direction.ASC, "price").and(byId);
            case "price_desc" -> Sort.by(Sort.Direction.DESC, "price").and(byId);
            default -> Sort.by(Sort.Direction.DESC, "rating").and(byId);
        };
    }
}
