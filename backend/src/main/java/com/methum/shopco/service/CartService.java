package com.methum.shopco.service;

import com.methum.shopco.dto.cart.AddCartItemRequest;
import com.methum.shopco.dto.cart.CartResponse;
import com.methum.shopco.entity.Cart;
import com.methum.shopco.entity.CartItem;
import com.methum.shopco.entity.Product;
import com.methum.shopco.entity.ProductImage;
import com.methum.shopco.entity.PromoCode;
import com.methum.shopco.exception.ApiException;
import com.methum.shopco.repository.CartRepository;
import com.methum.shopco.repository.ProductRepository;
import com.methum.shopco.repository.PromoCodeRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Carts live in the database. A guest is identified by the cart id in a cookie, a signed-in customer by
 * their account. The server owns every price (Docs/API.md): the browser only ever displays what it receives.
 */
@Service
@RequiredArgsConstructor
public class CartService {

    public static final int MAX_QUANTITY = 10;
    /** Percentage off for signed-in customers, as promised by the "Sign up and get 20% off" banner. */
    public static final int WELCOME_PERCENT = 20;

    private static final BigDecimal DELIVERY_FEE = new BigDecimal("15.00");
    private static final BigDecimal HUNDRED = BigDecimal.valueOf(100);

    private final CartRepository carts;
    private final ProductRepository products;
    private final PromoCodeRepository promoCodes;

    @Transactional(readOnly = true)
    public CartResponse view(Optional<Long> userId, String cookieCartId) {
        return respond(find(userId, cookieCartId).orElse(null), userId.isPresent());
    }

    @Transactional
    public CartResponse addItem(Optional<Long> userId, String cookieCartId, AddCartItemRequest request) {
        Product product = products.findById(request.getProductId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Product not found."));
        Cart cart = find(userId, cookieCartId).orElseGet(() -> carts.save(Cart.create(userId.orElse(null))));

        CartItem line = cart.getItems().stream()
                .filter(item -> sameLine(item, product.getId(), request.getSize(), request.getColor()))
                .findFirst()
                .orElse(null);
        int quantity = Math.min(MAX_QUANTITY, (line == null ? 0 : line.getQuantity()) + request.getQuantity());
        ensureStock(product, quantity);

        if (line == null) {
            line = new CartItem();
            line.setCart(cart);
            line.setProduct(product);
            line.setSize(request.getSize().trim());
            line.setColor(request.getColor().trim());
            cart.getItems().add(line);
        }
        line.setQuantity(quantity);
        return respond(carts.save(cart), userId.isPresent());
    }

    @Transactional
    public CartResponse setQuantity(Optional<Long> userId, String cookieCartId, Long itemId, int quantity) {
        Cart cart = require(userId, cookieCartId);
        CartItem line = line(cart, itemId);
        ensureStock(line.getProduct(), quantity);
        line.setQuantity(quantity);
        return respond(carts.save(cart), userId.isPresent());
    }

    @Transactional
    public CartResponse removeItem(Optional<Long> userId, String cookieCartId, Long itemId) {
        Cart cart = require(userId, cookieCartId);
        cart.getItems().remove(line(cart, itemId));
        return respond(carts.save(cart), userId.isPresent());
    }

    @Transactional
    public CartResponse applyPromo(Optional<Long> userId, String cookieCartId, String code) {
        PromoCode promo = promoCodes.findByCodeIgnoreCaseAndActiveTrue(code.trim())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid promo code.", "code"));
        Cart cart = find(userId, cookieCartId).orElseGet(() -> carts.save(Cart.create(userId.orElse(null))));
        cart.setPromoCode(promo.getCode());
        return respond(carts.save(cart), userId.isPresent());
    }

    /**
     * Called after login, register or Google sign-in: the customer's own cart takes over the items from
     * the guest cart they were using, and the guest cart is removed.
     *
     * @return the id of the cart the browser should keep using
     */
    @Transactional
    public String attachToUser(Long userId, String guestCartId) {
        Cart own = carts.findFirstByUserIdOrderByUpdatedAtDesc(userId).orElse(null);
        Cart guest = guestCartId == null ? null : carts.findById(guestCartId).filter(c -> c.getUserId() == null).orElse(null);

        if (guest == null) {
            return own == null ? null : own.getId();
        }
        if (own == null) {
            guest.setUserId(userId);
            return carts.save(guest).getId();
        }
        for (CartItem item : guest.getItems()) {
            CartItem existing = own.getItems().stream()
                    .filter(line -> sameLine(line, item.getProduct().getId(), item.getSize(), item.getColor()))
                    .findFirst()
                    .orElse(null);
            if (existing == null) {
                CartItem copy = new CartItem();
                copy.setCart(own);
                copy.setProduct(item.getProduct());
                copy.setSize(item.getSize());
                copy.setColor(item.getColor());
                copy.setQuantity(item.getQuantity());
                own.getItems().add(copy);
            } else {
                existing.setQuantity(Math.min(
                        MAX_QUANTITY,
                        Math.min(item.getProduct().getStock(), existing.getQuantity() + item.getQuantity())));
            }
        }
        if (own.getPromoCode() == null) own.setPromoCode(guest.getPromoCode());
        carts.delete(guest);
        return carts.save(own).getId();
    }

    private Optional<Cart> find(Optional<Long> userId, String cookieCartId) {
        if (userId.isPresent()) {
            return carts.findFirstByUserIdOrderByUpdatedAtDesc(userId.get());
        }
        if (cookieCartId == null || cookieCartId.isBlank()) return Optional.empty();
        // A guest only ever reaches guest carts; a customer's cart is never exposed through a leftover cookie.
        return carts.findById(cookieCartId).filter(cart -> cart.getUserId() == null);
    }

    private Cart require(Optional<Long> userId, String cookieCartId) {
        return find(userId, cookieCartId).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Cart not found."));
    }

    private static CartItem line(Cart cart, Long itemId) {
        return cart.getItems().stream()
                .filter(item -> item.getId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Item not found in your cart."));
    }

    private static boolean sameLine(CartItem item, Long productId, String size, String color) {
        return item.getProduct().getId().equals(productId)
                && item.getSize().equalsIgnoreCase(size.trim())
                && item.getColor().equalsIgnoreCase(color.trim());
    }

    private static void ensureStock(Product product, int quantity) {
        if (quantity > product.getStock()) {
            throw new ApiException(HttpStatus.CONFLICT, "Only " + product.getStock() + " left in stock.");
        }
    }

    private CartResponse respond(Cart cart, boolean signedIn) {
        List<CartItem> items = cart == null ? List.of() : cart.getItems();
        List<CartResponse.Line> lines = items.stream().map(CartService::toLine).toList();

        BigDecimal subtotal = lines.stream()
                .map(CartResponse.Line::getLineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(2, RoundingMode.HALF_UP);

        int welcome = signedIn ? WELCOME_PERCENT : 0;
        String promoCode = cart == null ? null : cart.getPromoCode();
        int promo = promoCode == null
                ? 0
                : promoCodes.findByCodeIgnoreCaseAndActiveTrue(promoCode)
                        .map(PromoCode::getDiscountPercent)
                        .orElse(0);
        int percent = Math.max(welcome, promo);
        String source = percent == 0 ? null : welcome >= promo ? "welcome" : "promo";

        BigDecimal discount = subtotal.multiply(BigDecimal.valueOf(percent)).divide(HUNDRED, 2, RoundingMode.HALF_UP);
        BigDecimal delivery = items.isEmpty() ? BigDecimal.ZERO.setScale(2) : DELIVERY_FEE;

        return CartResponse.builder()
                .id(cart == null ? null : cart.getId())
                .items(lines)
                .totalQuantities(items.stream().mapToInt(CartItem::getQuantity).sum())
                .promoCode(promoCode)
                .promoPercent(promo)
                .discountPercent(percent)
                .discountSource(source)
                .subtotal(subtotal)
                .discount(discount)
                .deliveryFee(delivery)
                .total(subtotal.subtract(discount).add(delivery))
                .build();
    }

    private static CartResponse.Line toLine(CartItem item) {
        Product product = item.getProduct();
        BigDecimal lineTotal = product.getPrice()
                .multiply(BigDecimal.valueOf(item.getQuantity()))
                .setScale(2, RoundingMode.HALF_UP);
        return CartResponse.Line.builder()
                .id(item.getId())
                .productId(product.getId())
                .name(product.getName())
                .srcUrl(product.getImages().stream().findFirst().map(ProductImage::getUrl).orElse(null))
                .price(product.getPrice())
                .originalPrice(product.getOriginalPrice())
                .discountPercent(product.getDiscountPercent())
                .size(item.getSize())
                .color(item.getColor())
                .quantity(item.getQuantity())
                .lineTotal(lineTotal)
                .build();
    }
}
