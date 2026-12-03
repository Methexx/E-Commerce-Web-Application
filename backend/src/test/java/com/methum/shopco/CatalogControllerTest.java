package com.methum.shopco;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import jakarta.servlet.http.Cookie;
import com.methum.shopco.repository.ReviewRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

/** Runs against the seed data in data.sql, which mirrors the storefront's original mock data. */
class CatalogControllerTest extends AbstractIntegrationTest {

    @Autowired MockMvc mvc;
    @Autowired ReviewRepository reviews;

    /** Reviews written by a test must not leak into the next one: only the seeded rows have no user and a past date. */
    @AfterEach
    void removeReviewsWrittenByTests() {
        reviews.deleteAll(reviews.findAll().stream()
                .filter(review -> "Jamie".equals(review.getAuthorName()))
                .toList());
    }

    @Test
    void listsTheWholeCatalogueNineAtATime() throws Exception {
        mvc.perform(get("/api/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalItems", is(100)))
                .andExpect(jsonPath("$.totalPages", is(12)))
                .andExpect(jsonPath("$.items", hasSize(9)));
        mvc.perform(get("/api/products?page=11")).andExpect(jsonPath("$.items", hasSize(1)));
    }

    @Test
    void productsUseTheFieldNamesTheStorefrontExpects() throws Exception {
        mvc.perform(get("/api/products/2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title", is("Skinny Fit Jeans")))
                .andExpect(jsonPath("$.srcUrl", is("/images/pic2.png")))
                .andExpect(jsonPath("$.price", is(240.0)))
                .andExpect(jsonPath("$.originalPrice", is(260.0)))
                .andExpect(jsonPath("$.discount.percentage", is(20)))
                .andExpect(jsonPath("$.discount.amount", is(0)))
                .andExpect(jsonPath("$.rating", is(3.5)))
                .andExpect(jsonPath("$.category", is("Jeans")))
                .andExpect(jsonPath("$.style", is("Casual")))
                .andExpect(jsonPath("$.gallery").doesNotExist());
        mvc.perform(get("/api/products/9"))
                .andExpect(jsonPath("$.gallery", hasSize(3)))
                .andExpect(jsonPath("$.gallery[1]", is("/images/pic10.png")));
        mvc.perform(get("/api/products/9999")).andExpect(status().isNotFound());
    }

    @Test
    void filtersAndSortsLikeTheStorefront() throws Exception {
        mvc.perform(get("/api/products?style=Formal")).andExpect(jsonPath("$.totalItems", is(23)));
        mvc.perform(get("/api/products?onSale=true")).andExpect(jsonPath("$.totalItems", is(46)));
        mvc.perform(get("/api/products?search=jeans")).andExpect(jsonPath("$.totalItems", is(15)));
        mvc.perform(get("/api/products?category=Hoodie")).andExpect(jsonPath("$.totalItems", is(0)));
        mvc.perform(get("/api/products?minPrice=100&maxPrice=150")).andExpect(jsonPath("$.totalItems", is(39)));
        mvc.perform(get("/api/products?sort=price_desc")).andExpect(jsonPath("$.items[0].price", is(260.0)));
        mvc.perform(get("/api/products?sort=newest")).andExpect(jsonPath("$.items[0].id", is(100)));
        mvc.perform(get("/api/products?colors=Red,Blue&sizes=Large"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalItems", is(30)));
    }

    @Test
    void homeSectionsAreTheHandPickedProducts() throws Exception {
        mvc.perform(get("/api/products/new-arrivals"))
                .andExpect(jsonPath("$", hasSize(4)))
                .andExpect(jsonPath("$[0].id", is(1)))
                .andExpect(jsonPath("$[3].id", is(4)));
        mvc.perform(get("/api/products/top-selling"))
                .andExpect(jsonPath("$", hasSize(4)))
                .andExpect(jsonPath("$[0].id", is(5)));
        mvc.perform(get("/api/products/9/related"))
                .andExpect(jsonPath("$", hasSize(4)))
                .andExpect(jsonPath("$[0].title", is("Polo with Contrast Trims")));
        mvc.perform(get("/api/products/curated")).andExpect(jsonPath("$", hasSize(13)));
    }

    @Test
    void filtersListTheColoursAndSizesInDisplayOrder() throws Exception {
        mvc.perform(get("/api/products/filters"))
                .andExpect(jsonPath("$.colors", hasSize(10)))
                .andExpect(jsonPath("$.colors[0].name", is("Green")))
                .andExpect(jsonPath("$.colors[0].hex", is("#00C12B")))
                .andExpect(jsonPath("$.sizes", hasSize(9)))
                .andExpect(jsonPath("$.sizes[0]", is("XX-Small")))
                .andExpect(jsonPath("$.categories", hasSize(5)));
    }

    @Test
    void reviewsAndTestimonialsAreStoredInTheDatabase() throws Exception {
        mvc.perform(get("/api/testimonials"))
                .andExpect(jsonPath("$", hasSize(6)))
                .andExpect(jsonPath("$[0].user", is("Sarah M.")));
        mvc.perform(get("/api/products/9/reviews"))
                .andExpect(jsonPath("$.items", hasSize(6)))
                .andExpect(jsonPath("$.items[0].user", is("Zoe F.")))
                .andExpect(jsonPath("$.items[0].date", is("August 25, 2023")))
                .andExpect(jsonPath("$.displayCount", is(451)));
        mvc.perform(get("/api/products/9/reviews?sort=oldest&limit=2"))
                .andExpect(jsonPath("$.items[0].user", is("Samantha D.")));
        mvc.perform(get("/api/products/9/reviews?rating=5&limit=50")).andExpect(jsonPath("$.totalItems", is(5)));
    }

    @Test
    void anyoneCanWriteAReviewAndEveryoneSeesIt() throws Exception {
        mvc.perform(post("/api/products/9/reviews")
                        .cookie(new Cookie("shopco_token", "garbage"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"authorName\":\"Jamie\",\"rating\":5,\"comment\":\"Great fit\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.user", is("Jamie")))
                .andExpect(jsonPath("$.content", is("\"Great fit\"")));
        mvc.perform(get("/api/products/9/reviews"))
                .andExpect(jsonPath("$.items[0].user", is("Jamie")))
                .andExpect(jsonPath("$.displayCount", is(452)));

        mvc.perform(post("/api/products/9/reviews")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"authorName\":\"\",\"rating\":9,\"comment\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.authorName").exists())
                .andExpect(jsonPath("$.errors.rating").exists())
                .andExpect(jsonPath("$.errors.comment").exists());
        mvc.perform(post("/api/products/9999/reviews")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"authorName\":\"A\",\"rating\":4,\"comment\":\"ok\"}"))
                .andExpect(status().isNotFound());
    }
}
