package com.methum.shopco.service;

import com.methum.shopco.config.AuthProperties;
import com.methum.shopco.exception.ApiException;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.stereotype.Service;

/** Verifies a Google ID token (signature via Google's public keys, audience, issuer, expiry). */
@Service
@RequiredArgsConstructor
public class GoogleTokenVerifier {

    private static final String JWKS_URI = "https://www.googleapis.com/oauth2/v3/certs";
    private static final List<String> ISSUERS = List.of("https://accounts.google.com", "accounts.google.com");

    private final AuthProperties properties;
    private volatile JwtDecoder decoder;

    /** The facts we take from a verified Google account. */
    public record GoogleIdentity(String subject, String email, String name) {}

    public GoogleIdentity verify(String credential) {
        String clientId = properties.getGoogleClientId();
        if (clientId == null || clientId.isBlank()) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "Google sign-in is not configured.");
        }
        Jwt jwt;
        try {
            jwt = decoder(clientId).decode(credential);
        } catch (JwtException ex) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Google sign-in failed. Please try again.");
        }
        String email = jwt.getClaimAsString("email");
        if (email == null || !Boolean.TRUE.equals(jwt.getClaimAsBoolean("email_verified"))) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Your Google email address is not verified.");
        }
        String name = jwt.getClaimAsString("name");
        return new GoogleIdentity(jwt.getSubject(), email, name == null || name.isBlank() ? email : name);
    }

    private JwtDecoder decoder(String clientId) {
        if (decoder == null) {
            NimbusJwtDecoder built = NimbusJwtDecoder.withJwkSetUri(JWKS_URI).build();
            OAuth2TokenValidator<Jwt> issuer = token -> {
                String iss = token.getIssuer() == null ? null : token.getIssuer().toString();
                return iss != null && ISSUERS.contains(iss)
                        ? OAuth2TokenValidatorResult.success()
                        : OAuth2TokenValidatorResult.failure(new OAuth2Error("invalid_issuer"));
            };
            OAuth2TokenValidator<Jwt> audience = token -> token.getAudience() != null
                            && token.getAudience().contains(clientId)
                    ? OAuth2TokenValidatorResult.success()
                    : OAuth2TokenValidatorResult.failure(new OAuth2Error("invalid_audience"));
            built.setJwtValidator(new org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator<>(
                    JwtValidators.createDefault(), issuer, audience));
            decoder = built;
        }
        return decoder;
    }
}
