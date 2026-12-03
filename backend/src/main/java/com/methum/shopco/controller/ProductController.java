package com.methum.shopco.controller;

import com.methum.shopco.dto.catalog.FiltersResponse;
import com.methum.shopco.dto.catalog.ProductFilter;
import com.methum.shopco.dto.catalog.ProductPageResponse;
import com.methum.shopco.dto.catalog.ProductResponse;
import com.methum.shopco.service.ProductService;
import java.math.BigDecimal;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    @GetMapping
    public ProductPageResponse list(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String style,
            @RequestParam(required = false) List<String> colors,
            @RequestParam(required = false) List<String> sizes,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(defaultValue = "false") boolean onSale,
            @RequestParam(defaultValue = "popular") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "9") int limit) {
        ProductFilter filter = ProductFilter.builder()
                .search(search)
                .category(category)
                .style(style)
                .colors(colors)
                .sizes(sizes)
                .minPrice(minPrice)
                .maxPrice(maxPrice)
                .onSale(onSale)
                .build();
        return productService.list(filter, sort, page, limit);
    }

    @GetMapping("/new-arrivals")
    public List<ProductResponse> newArrivals() {
        return productService.newArrivals();
    }

    @GetMapping("/top-selling")
    public List<ProductResponse> topSelling() {
        return productService.topSelling();
    }

    @GetMapping("/curated")
    public List<ProductResponse> curated() {
        return productService.curated();
    }

    @GetMapping("/filters")
    public FiltersResponse filters() {
        return productService.filters();
    }

    @GetMapping("/{id}")
    public ProductResponse get(@PathVariable Long id) {
        return productService.get(id);
    }

    @GetMapping("/{id}/related")
    public List<ProductResponse> related(@PathVariable Long id) {
        return productService.related(id);
    }
}
