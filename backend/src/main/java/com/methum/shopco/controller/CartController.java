package com.methum.shopco.controller;

import com.methum.shopco.config.AuthProperties;
import com.methum.shopco.dto.cart.AddCartItemRequest;
import com.methum.shopco.dto.cart.CartResponse;
import com.methum.shopco.dto.cart.PromoCodeRequest;
import com.methum.shopco.dto.cart.QuantityRequest;
import com.methum.shopco.service.CartService;
import com.methum.shopco.service.CurrentUserResolver;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.time.Duration;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** The visitor's own cart: found through the signed-in account, or the guest cart id kept in a cookie. */
@RestController
@RequestMapping("/api/carts/current")
@RequiredArgsConstructor
public class CartController {

    public static final String CART_COOKIE = "shopco_cart";
    private static final Duration CART_COOKIE_AGE = Duration.ofDays(30);

    private final CartService cartService;
    private final CurrentUserResolver currentUser;
    private final AuthProperties properties;

    @GetMapping
    public ResponseEntity<CartResponse> get(
            HttpServletRequest http, @CookieValue(name = CART_COOKIE, required = false) String cartId) {
        return reply(cartService.view(currentUser.userId(http), cartId));
    }

    @PostMapping("/items")
    public ResponseEntity<CartResponse> add(
            @Valid @RequestBody AddCartItemRequest request,
            HttpServletRequest http,
            @CookieValue(name = CART_COOKIE, required = false) String cartId) {
        return reply(cartService.addItem(currentUser.userId(http), cartId, request));
    }

    @PatchMapping("/items/{itemId}")
    public ResponseEntity<CartResponse> setQuantity(
            @PathVariable Long itemId,
            @Valid @RequestBody QuantityRequest request,
            HttpServletRequest http,
            @CookieValue(name = CART_COOKIE, required = false) String cartId) {
        return reply(cartService.setQuantity(currentUser.userId(http), cartId, itemId, request.getQuantity()));
    }

    @DeleteMapping("/items/{itemId}")
    public ResponseEntity<CartResponse> remove(
            @PathVariable Long itemId,
            HttpServletRequest http,
            @CookieValue(name = CART_COOKIE, required = false) String cartId) {
        return reply(cartService.removeItem(currentUser.userId(http), cartId, itemId));
    }

    @PostMapping("/promo-code")
    public ResponseEntity<CartResponse> promo(
            @Valid @RequestBody PromoCodeRequest request,
            HttpServletRequest http,
            @CookieValue(name = CART_COOKIE, required = false) String cartId) {
        Optional<Long> userId = currentUser.userId(http);
        return reply(cartService.applyPromo(userId, cartId, request.getCode()));
    }

    private ResponseEntity<CartResponse> reply(CartResponse cart) {
        ResponseEntity.BodyBuilder builder = ResponseEntity.ok();
        if (cart.getId() != null) {
            builder.header(HttpHeaders.SET_COOKIE, cartCookie(cart.getId(), CART_COOKIE_AGE).toString());
        }
        return builder.body(cart);
    }

    public ResponseCookie cartCookie(String value, Duration maxAge) {
        return ResponseCookie.from(CART_COOKIE, value)
                .httpOnly(true)
                .secure(properties.isCookieSecure())
                .sameSite(properties.getCookieSameSite())
                .path("/")
                .maxAge(maxAge)
                .build();
    }
}
