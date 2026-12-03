package com.methum.shopco.service;

import com.methum.shopco.config.AuthProperties;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.stereotype.Service;

/**
 * Finds the signed-in user on endpoints that work for guests too (reviews, cart). An expired or
 * damaged cookie simply means "guest", so it can never make a public page fail.
 */
@Service
@RequiredArgsConstructor
public class CurrentUserResolver {

    private final JwtDecoder jwtDecoder;
    private final AuthProperties properties;

    public Optional<Long> userId(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) return Optional.empty();
        for (Cookie cookie : cookies) {
            if (cookie.getName().equals(properties.getCookieName()) && !cookie.getValue().isBlank()) {
                try {
                    return Optional.of(Long.valueOf(jwtDecoder.decode(cookie.getValue()).getSubject()));
                } catch (JwtException | NumberFormatException ex) {
                    return Optional.empty();
                }
            }
        }
        return Optional.empty();
    }
}
