package com.methum.shopco.controller;

import com.methum.shopco.config.AuthProperties;
import com.methum.shopco.dto.auth.ChangePasswordRequest;
import com.methum.shopco.dto.auth.ForgotPasswordRequest;
import com.methum.shopco.dto.auth.GoogleLoginRequest;
import com.methum.shopco.dto.auth.LoginRequest;
import com.methum.shopco.dto.auth.MessageResponse;
import com.methum.shopco.dto.auth.RegisterRequest;
import com.methum.shopco.dto.auth.ResetPasswordRequest;
import com.methum.shopco.dto.auth.UpdateProfileRequest;
import com.methum.shopco.dto.auth.UserResponse;
import com.methum.shopco.dto.auth.VerifyEmailRequest;
import com.methum.shopco.service.AuthService;
import com.methum.shopco.service.AuthService.AuthResult;
import com.methum.shopco.service.CartService;
import com.methum.shopco.service.PasswordResetService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.time.Duration;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final PasswordResetService passwordResetService;
    private final AuthProperties properties;
    private final CartService cartService;
    private final CartController cartController;

    @PostMapping("/register")
    public ResponseEntity<MessageResponse> register(@Valid @RequestBody RegisterRequest request) {
        authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(new MessageResponse("Check your email for a verification code."));
    }

    @PostMapping("/verify-email")
    public ResponseEntity<UserResponse> verifyEmail(@Valid @RequestBody VerifyEmailRequest request,
            @CookieValue(name = CartController.CART_COOKIE, required = false) String guestCart) {
        return signedIn(HttpStatus.OK, authService.verifyEmail(request.getEmail(), request.getCode()), guestCart);
    }

    @PostMapping("/resend-verification")
    public MessageResponse resendVerification(@Valid @RequestBody ForgotPasswordRequest request) {
        authService.resendCode(request.getEmail());
        return new MessageResponse("If verification is pending, a code will be sent.");
    }

    @PostMapping("/login")
    public ResponseEntity<UserResponse> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletRequest http,
            @CookieValue(name = CartController.CART_COOKIE, required = false) String guestCart) {
        return signedIn(HttpStatus.OK, authService.login(request, http.getRemoteAddr()), guestCart);
    }

    @PostMapping("/google")
    public ResponseEntity<UserResponse> google(
            @Valid @RequestBody GoogleLoginRequest request,
            @CookieValue(name = CartController.CART_COOKIE, required = false) String guestCart) {
        return signedIn(HttpStatus.OK, authService.loginWithGoogle(request), guestCart);
    }

    @GetMapping("/me")
    public UserResponse me(@AuthenticationPrincipal Jwt jwt) {
        return UserResponse.from(authService.currentUser(userId(jwt)));
    }

    @PatchMapping("/me")
    public UserResponse updateMe(
            @AuthenticationPrincipal Jwt jwt, @Valid @RequestBody UpdateProfileRequest request) {
        return UserResponse.from(authService.updateName(userId(jwt), request.getName()));
    }

    @PostMapping("/change-password")
    public MessageResponse changePassword(
            @AuthenticationPrincipal Jwt jwt, @Valid @RequestBody ChangePasswordRequest request) {
        authService.changePassword(userId(jwt), request);
        return new MessageResponse("Your password has been changed.");
    }

    @PostMapping("/logout")
    public ResponseEntity<MessageResponse> logout() {
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie("", Duration.ZERO).toString())
                // Forget the cart cookie too, so the next visit starts with an empty cart.
                .header(HttpHeaders.SET_COOKIE, cartController.cartCookie("", Duration.ZERO).toString())
                .body(new MessageResponse("Signed out."));
    }

    @PostMapping("/forgot-password")
    public MessageResponse forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        passwordResetService.requestReset(request.getEmail());
        return new MessageResponse("If an account exists for this email, a reset link has been sent.");
    }

    @PostMapping("/reset-password")
    public MessageResponse resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        passwordResetService.resetPassword(request.getToken(), request.getPassword());
        return new MessageResponse("Your password has been updated. You can now log in.");
    }

    private ResponseEntity<UserResponse> signedIn(HttpStatus status, AuthResult result, String guestCartId) {
        // The guest cart (if any) is merged into the customer's own cart.
        String cartId = cartService.attachToUser(result.user().getId(), guestCartId);
        ResponseEntity.BodyBuilder builder = ResponseEntity.status(status)
                .header(HttpHeaders.SET_COOKIE, cookie(result.token(), result.ttl()).toString());
        if (cartId != null) {
            builder.header(
                    HttpHeaders.SET_COOKIE,
                    cartController.cartCookie(cartId, Duration.ofDays(30)).toString());
        }
        return builder.body(UserResponse.from(result.user()));
    }

    private ResponseCookie cookie(String value, Duration maxAge) {
        return ResponseCookie.from(properties.getCookieName(), value)
                .httpOnly(true)
                .secure(properties.isCookieSecure())
                .sameSite(properties.getCookieSameSite())
                .path("/")
                .maxAge(maxAge)
                .build();
    }

    private static Long userId(Jwt jwt) {
        return Long.valueOf(jwt.getSubject());
    }
}
