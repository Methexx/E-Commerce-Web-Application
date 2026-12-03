package com.methum.shopco;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import com.methum.shopco.repository.CartRepository;
import com.methum.shopco.repository.NewsletterSubscriberRepository;
import com.methum.shopco.repository.PasswordResetTokenRepository;
import com.methum.shopco.repository.UserRepository;
import jakarta.mail.internet.MimeMessage;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

class CartControllerTest extends AbstractIntegrationTest {

    @Autowired MockMvc mvc;
    @Autowired CartRepository carts;
    @Autowired UserRepository users;
    @Autowired PasswordResetTokenRepository resetTokens;
    @Autowired NewsletterSubscriberRepository subscribers;

    @BeforeEach
    void clean() {
        carts.deleteAll();
        resetTokens.deleteAll();
        users.deleteAll();
        subscribers.deleteAll();
    }

    private static String item(int productId, String size, String color, int quantity) {
        return "{\"productId\":" + productId + ",\"size\":\"" + size + "\",\"color\":\"" + color
                + "\",\"quantity\":" + quantity + "}";
    }

    private MvcResult addAsGuest(Cookie cart, String body) throws Exception {
        var request = post("/api/carts/current/items").contentType(MediaType.APPLICATION_JSON).content(body);
        if (cart != null) request.cookie(cart);
        return mvc.perform(request).andExpect(status().isOk()).andReturn();
    }

    /** Registers, then confirms the emailed code; confirming signs in and brings the guest cart along. */
    private Cookie registerAndGetCookie(Cookie guestCart, String email) throws Exception {
        mvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Ada Lovelace\",\"email\":\"" + email + "\",\"password\":\"Strong123\"}"))
                .andExpect(status().isCreated());
        var verify = post("/api/auth/verify-email")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"" + email + "\",\"code\":\"" + lastVerificationCode() + "\"}");
        if (guestCart != null) verify.cookie(guestCart);
        return mvc.perform(verify).andExpect(status().isOk()).andReturn().getResponse().getCookie("shopco_token");
    }

    @Test
    void emptyCartHasNoDeliveryFee() throws Exception {
        mvc.perform(get("/api/carts/current"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items", hasSize(0)))
                .andExpect(jsonPath("$.id").doesNotExist())
                .andExpect(jsonPath("$.total", is(0.0)))
                .andExpect(jsonPath("$.deliveryFee", is(0.0)));
    }

    @Test
    void guestCartIsSavedInTheDatabaseAndPricedByTheServer() throws Exception {
        MvcResult first = addAsGuest(null, item(1, "Large", "Brown", 1));
        Cookie cart = first.getResponse().getCookie("shopco_cart");
        assertThat(cart).isNotNull();
        assertThat(cart.isHttpOnly()).isTrue();

        addAsGuest(cart, item(6, "Large", "Brown", 2));
        addAsGuest(cart, item(1, "Large", "Brown", 1)); // same line: quantity adds up

        mvc.perform(get("/api/carts/current").cookie(cart))
                .andExpect(jsonPath("$.items", hasSize(2)))
                .andExpect(jsonPath("$.items[0].name", is("T-shirt with Tape Details")))
                .andExpect(jsonPath("$.items[0].quantity", is(2)))
                .andExpect(jsonPath("$.subtotal", is(530.0))) // 2 x 120 + 2 x 145
                .andExpect(jsonPath("$.discountPercent", is(0)))
                .andExpect(jsonPath("$.deliveryFee", is(15.0)))
                .andExpect(jsonPath("$.total", is(545.0)))
                .andExpect(jsonPath("$.totalQuantities", is(4)));
        assertThat(carts.count()).isEqualTo(1);
    }

    @Test
    void quantityAndRemovalWorkAndAreCappedAtTen() throws Exception {
        Cookie cart = addAsGuest(null, item(1, "Large", "Brown", 1)).getResponse().getCookie("shopco_cart");
        MvcResult view = mvc.perform(get("/api/carts/current").cookie(cart)).andReturn();
        int lineId = JsonPath.read(view.getResponse().getContentAsString(), "$.items[0].id");

        mvc.perform(patch("/api/carts/current/items/" + lineId)
                        .cookie(cart)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"quantity\":4}"))
                .andExpect(jsonPath("$.items[0].quantity", is(4)))
                .andExpect(jsonPath("$.subtotal", is(480.0)));
        mvc.perform(patch("/api/carts/current/items/" + lineId)
                        .cookie(cart)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"quantity\":11}"))
                .andExpect(status().isBadRequest());
        mvc.perform(delete("/api/carts/current/items/" + lineId).cookie(cart))
                .andExpect(jsonPath("$.items", hasSize(0)))
                .andExpect(jsonPath("$.total", is(0.0)));
    }

    @Test
    void promoCodeAppliesAndInvalidOnesAreRejected() throws Exception {
        Cookie cart = addAsGuest(null, item(1, "Large", "Brown", 1)).getResponse().getCookie("shopco_cart");

        mvc.perform(post("/api/carts/current/promo-code")
                        .cookie(cart)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"code\":\"nope\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.code").exists());

        mvc.perform(post("/api/carts/current/promo-code")
                        .cookie(cart)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"code\":\"save20\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.promoCode", is("SAVE20")))
                .andExpect(jsonPath("$.discountPercent", is(20)))
                .andExpect(jsonPath("$.discountSource", is("promo")))
                .andExpect(jsonPath("$.discount", is(24.0)))
                .andExpect(jsonPath("$.total", is(111.0))); // 120 - 24 + 15
    }

    @Test
    void signedInCustomersGetTheWelcomeDiscountWithoutStacking() throws Exception {
        Cookie guest = addAsGuest(null, item(1, "Large", "Brown", 1)).getResponse().getCookie("shopco_cart");
        addAsGuest(guest, item(6, "Large", "Brown", 1));
        Cookie session = registerAndGetCookie(guest, "ada@example.com");

        // The guest cart followed the customer and now shows 20% off: 265 -> 53 off, + 15 delivery.
        mvc.perform(get("/api/carts/current").cookie(session))
                .andExpect(jsonPath("$.items", hasSize(2)))
                .andExpect(jsonPath("$.subtotal", is(265.0)))
                .andExpect(jsonPath("$.discountPercent", is(20)))
                .andExpect(jsonPath("$.discountSource", is("welcome")))
                .andExpect(jsonPath("$.discount", is(53.0)))
                .andExpect(jsonPath("$.total", is(227.0)));

        // SAVE20 is also 20%, so it does not stack on top of the welcome offer.
        mvc.perform(post("/api/carts/current/promo-code")
                        .cookie(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"code\":\"SAVE20\"}"))
                .andExpect(jsonPath("$.discountPercent", is(20)))
                .andExpect(jsonPath("$.discountSource", is("welcome")))
                .andExpect(jsonPath("$.total", is(227.0)));
    }

    @Test
    void loggingBackInMergesAGuestCartAndLogoutStartsFresh() throws Exception {
        Cookie guest = addAsGuest(null, item(1, "Large", "Brown", 1)).getResponse().getCookie("shopco_cart");
        Cookie session = registerAndGetCookie(guest, "ada@example.com");

        // Log out: both cookies are cleared, so the next visit has an empty cart.
        MvcResult logout = mvc.perform(post("/api/auth/logout").cookie(session)).andReturn();
        assertThat(logout.getResponse().getHeaders("Set-Cookie")).anyMatch(c -> c.startsWith("shopco_cart=;"));
        mvc.perform(get("/api/carts/current")).andExpect(jsonPath("$.items", hasSize(0)));

        // A leftover cookie of the customer's cart is not a way into it.
        mvc.perform(get("/api/carts/current").cookie(guest)).andExpect(jsonPath("$.items", hasSize(0)));

        // As a guest again: add a different product, then log in. Both carts are merged.
        Cookie newGuest = addAsGuest(null, item(6, "Large", "Brown", 1)).getResponse().getCookie("shopco_cart");
        MvcResult login = mvc.perform(post("/api/auth/login")
                        .cookie(newGuest)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"ada@example.com\",\"password\":\"Strong123\"}"))
                .andExpect(status().isOk())
                .andReturn();
        Cookie again = login.getResponse().getCookie("shopco_token");
        mvc.perform(get("/api/carts/current").cookie(again))
                .andExpect(jsonPath("$.items", hasSize(2)))
                .andExpect(jsonPath("$.subtotal", is(265.0)));
        assertThat(carts.count()).isEqualTo(1);
    }

    @Test
    void invalidItemsAreRejected() throws Exception {
        mvc.perform(post("/api/carts/current/items")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(item(9999, "Large", "Brown", 1)))
                .andExpect(status().isNotFound());
        mvc.perform(post("/api/carts/current/items")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"productId\":1,\"size\":\"\",\"color\":\"Brown\",\"quantity\":0}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.size").exists())
                .andExpect(jsonPath("$.errors.quantity").exists());
    }

    @Test
    void newsletterSubscribesOnceAndValidatesTheEmail() throws Exception {
        mvc.perform(post("/api/newsletter")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"fan@example.com\"}"))
                .andExpect(status().isCreated());
        assertThat(lastEmail()).contains("You're subscribed", "SAVE20", "/shop");
        mvc.perform(post("/api/newsletter")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"FAN@example.com\"}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.errors.email").exists());
        verify(mailSender, times(1)).send(any(MimeMessage.class)); // no second welcome email
        mvc.perform(post("/api/newsletter")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"no-at-sign.com\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.email").exists());
        assertThat(subscribers.count()).isEqualTo(1);
    }
}
