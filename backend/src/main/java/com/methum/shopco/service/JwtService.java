package com.methum.shopco.service;

import com.methum.shopco.config.AuthProperties;
import com.methum.shopco.entity.User;
import java.time.Duration;
import java.time.Instant;
import lombok.RequiredArgsConstructor;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

/** Issues the signed token that is stored in the httpOnly cookie. */
@Service
@RequiredArgsConstructor
public class JwtService {

    public static final String ISSUER = "shopco";

    private final JwtEncoder jwtEncoder;
    private final AuthProperties properties;

    public Duration ttl(boolean remember) {
        return remember ? properties.getRememberTtl() : properties.getTokenTtl();
    }

    public String issue(User user, boolean remember) {
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer(ISSUER)
                .issuedAt(now)
                .expiresAt(now.plus(ttl(remember)))
                .subject(String.valueOf(user.getId()))
                .claim("email", user.getEmail())
                .claim("role", user.getRole().name())
                .build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        return jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
    }
}
