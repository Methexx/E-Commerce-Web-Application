package com.methum.shopco.service;

import com.methum.shopco.config.AuthProperties;
import com.methum.shopco.entity.PasswordResetToken;
import com.methum.shopco.entity.User;
import com.methum.shopco.exception.ApiException;
import com.methum.shopco.repository.PasswordResetTokenRepository;
import com.methum.shopco.repository.UserRepository;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class PasswordResetService {

    private final UserRepository users;
    private final PasswordResetTokenRepository tokens;
    private final PasswordEncoder passwordEncoder;
    private final AuthProperties properties;
    private final SecureRandom random = new SecureRandom();

    /** Always completes quietly so the response never reveals whether an email is registered. */
    @Transactional
    public void requestReset(String rawEmail) {
        users.findByEmail(AuthService.normalize(rawEmail)).ifPresent(user -> {
            tokens.deleteByUser(user);
            String rawToken = newToken();
            tokens.save(PasswordResetToken.builder()
                    .user(user)
                    .tokenHash(hash(rawToken))
                    .expiresAt(Instant.now().plus(properties.getResetTokenTtl()))
                    .build());
            deliver(user, properties.getFrontendUrl() + "/reset-password?token=" + rawToken);
        });
    }

    @Transactional
    public void resetPassword(String rawToken, String newPassword) {
        PasswordResetToken token = tokens.findByTokenHash(hash(rawToken))
                .filter(found -> found.getUsedAt() == null && found.getExpiresAt().isAfter(Instant.now()))
                .orElseThrow(() -> new ApiException(
                        HttpStatus.BAD_REQUEST, "This reset link is invalid or has expired.", "token"));
        User user = token.getUser();
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        users.save(user);
        token.setUsedAt(Instant.now());
        tokens.save(token);
    }

    private void deliver(User user, String link) {
        if ("log".equals(properties.getMailMode())) {
            // Local development: no mail server, so the link is printed to the console.
            log.info("Password reset link for {}: {}", user.getEmail(), link);
        }
    }

    private String newToken() {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    public static String hash(String value) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException(ex);
        }
    }
}
