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
import java.time.Instant;
import java.security.SecureRandom;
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
    private final AuthMailService mail;
    private final SecureRandom random = new SecureRandom();

    @Transactional
    public void register(RegisterRequest request) {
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
                .emailVerified(false)
                .build());
        sendCode(user);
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
        if (Boolean.FALSE.equals(user.getEmailVerified())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Please verify your email before logging in.");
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
            if (Boolean.FALSE.equals(user.getEmailVerified())) {
                // Do not preserve a password set by someone who did not control this address.
                user.setPasswordHash(null);
            }
            user.setGoogleSub(identity.subject());
        }
        user.setEmailVerified(true);
        user.setVerificationCodeHash(null);
        return result(users.save(user), true);
    }

    @Transactional(noRollbackFor = ApiException.class)
    public AuthResult verifyEmail(String rawEmail, String code) {
        User user = users.findByEmail(normalize(rawEmail)).orElseThrow(() ->
                new ApiException(HttpStatus.BAD_REQUEST, "Invalid or expired verification code."));
        if (!Boolean.FALSE.equals(user.getEmailVerified()) || user.getVerificationCodeHash() == null
                || user.getVerificationExpiresAt() == null || !user.getVerificationExpiresAt().isAfter(Instant.now())
                || user.getVerificationAttempts() >= 5) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid or expired verification code. Request a new code.");
        }
        if (!passwordEncoder.matches(code, user.getVerificationCodeHash())) {
            user.setVerificationAttempts(user.getVerificationAttempts() + 1);
            users.save(user);
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid or expired verification code.");
        }
        user.setEmailVerified(true);
        user.setVerificationCodeHash(null);
        user.setVerificationExpiresAt(null);
        users.save(user);
        return result(user, true);
    }

    @Transactional
    public void resendCode(String email) {
        users.findByEmail(normalize(email)).ifPresent(user -> {
            if (Boolean.FALSE.equals(user.getEmailVerified()) && (user.getVerificationSentAt() == null
                    || user.getVerificationSentAt().plusSeconds(60).isBefore(Instant.now()))) sendCode(user);
        });
    }

    private void sendCode(User user) {
        String code = String.format(java.util.Locale.ROOT, "%06d", random.nextInt(1_000_000));
        user.setVerificationCodeHash(passwordEncoder.encode(code));
        user.setVerificationExpiresAt(Instant.now().plusSeconds(600));
        user.setVerificationSentAt(Instant.now());
        user.setVerificationAttempts(0);
        users.save(user);
        mail.sendVerificationCode(user.getEmail(), code);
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
