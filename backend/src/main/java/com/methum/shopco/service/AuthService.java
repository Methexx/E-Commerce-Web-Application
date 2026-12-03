package com.methum.shopco.service;

import com.methum.shopco.dto.auth.ChangePasswordRequest;
import com.methum.shopco.dto.auth.GoogleLoginRequest;
import com.methum.shopco.dto.auth.LoginRequest;
import com.methum.shopco.dto.auth.RegisterRequest;
import com.methum.shopco.entity.AuthProvider;
import com.methum.shopco.entity.Role;
import com.methum.shopco.entity.User;
import com.methum.shopco.exception.ApiException;
import com.methum.shopco.repository.UserRepository;
import java.time.Duration;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    /** A signed-in user together with the cookie token that proves it. */
    public record AuthResult(User user, String token, Duration ttl) {}

    private static final String BAD_CREDENTIALS = "Incorrect email or password.";

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final GoogleTokenVerifier googleVerifier;
    private final LoginAttemptService loginAttempts;

    @Transactional
    public AuthResult register(RegisterRequest request) {
        String email = normalize(request.getEmail());
        if (users.existsByEmail(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.", "email");
        }
        User user = users.save(User.builder()
                .name(request.getName().trim())
                .email(email)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .provider(AuthProvider.LOCAL)
                .role(Role.USER)
                .build());
        return result(user, true);
    }

    @Transactional(readOnly = true)
    public AuthResult login(LoginRequest request, String clientIp) {
        String email = normalize(request.getEmail());
        String key = clientIp + "|" + email;
        if (loginAttempts.isBlocked(key)) {
            throw new ApiException(
                    HttpStatus.TOO_MANY_REQUESTS, "Too many failed attempts. Please try again in a few minutes.");
        }
        User user = users.findByEmail(email).orElse(null);
        boolean valid = user != null
                && user.getPasswordHash() != null
                && passwordEncoder.matches(request.getPassword(), user.getPasswordHash());
        if (!valid) {
            loginAttempts.recordFailure(key);
            throw new ApiException(HttpStatus.UNAUTHORIZED, BAD_CREDENTIALS);
        }
        loginAttempts.reset(key);
        return result(user, request.isRemember());
    }

    @Transactional
    public AuthResult loginWithGoogle(GoogleLoginRequest request) {
        GoogleTokenVerifier.GoogleIdentity identity = googleVerifier.verify(request.getCredential());
        String email = normalize(identity.email());

        User user = users.findByGoogleSub(identity.subject())
                .or(() -> users.findByEmail(email))
                .orElse(null);
        if (user == null) {
            user = User.builder()
                    .name(truncate(identity.name()))
                    .email(email)
                    .provider(AuthProvider.GOOGLE)
                    .googleSub(identity.subject())
                    .role(Role.USER)
                    .build();
        } else if (user.getGoogleSub() == null) {
            // Same verified email already registered with a password: link the Google account.
            user.setGoogleSub(identity.subject());
        }
        return result(users.save(user), true);
    }

    @Transactional(readOnly = true)
    public User currentUser(Long id) {
        return users.findById(id).orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Please log in to continue."));
    }

    @Transactional
    public User updateName(Long id, String name) {
        User user = currentUser(id);
        user.setName(name.trim());
        return users.save(user);
    }

    @Transactional
    public void changePassword(Long id, ChangePasswordRequest request) {
        User user = currentUser(id);
        if (user.getPasswordHash() != null) {
            String current = request.getCurrentPassword();
            if (current == null || current.isEmpty() || !passwordEncoder.matches(current, user.getPasswordHash())) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Your current password is incorrect.", "currentPassword");
            }
        }
        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        users.save(user);
    }

    private AuthResult result(User user, boolean remember) {
        return new AuthResult(user, jwtService.issue(user, remember), jwtService.ttl(remember));
    }

    static String normalize(String email) {
        return email.trim().toLowerCase();
    }

    private static String truncate(String name) {
        String trimmed = name.trim();
        return trimmed.length() <= 60 ? trimmed : trimmed.substring(0, 60);
    }
}
