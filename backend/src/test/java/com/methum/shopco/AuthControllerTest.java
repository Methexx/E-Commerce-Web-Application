package com.methum.shopco;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.reset;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.methum.shopco.entity.PasswordResetToken;
import com.methum.shopco.entity.User;
import com.methum.shopco.repository.PasswordResetTokenRepository;
import com.methum.shopco.repository.UserRepository;
import com.methum.shopco.service.GoogleTokenVerifier;
import com.methum.shopco.service.GoogleTokenVerifier.GoogleIdentity;
import com.methum.shopco.service.PasswordResetService;
import jakarta.mail.internet.MimeMessage;
import jakarta.servlet.http.Cookie;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.mail.MailSendException;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

class AuthControllerTest extends AbstractIntegrationTest {

    private static final String PASSWORD = "Strong123";

    @Autowired MockMvc mvc;
    @Autowired UserRepository users;
    @Autowired PasswordResetTokenRepository resetTokens;
    @MockitoBean GoogleTokenVerifier googleVerifier;

    @BeforeEach
    void clean() {
        resetTokens.deleteAll();
        users.deleteAll();
    }

    private static String json(String... pairs) {
        StringBuilder body = new StringBuilder("{");
        for (int i = 0; i < pairs.length; i += 2) {
            if (i > 0) body.append(',');
            body.append('"').append(pairs[i]).append("\":").append(pairs[i + 1]);
        }
        return body.append('}').toString();
    }

    private static String text(String value) {
        return "\"" + value + "\"";
    }

    /** Registers and confirms the emailed code, like a real visitor. */
    private MvcResult register(String email) throws Exception {
        mvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("name", text("Jamie Rivera"), "email", text(email), "password", text(PASSWORD))))
                .andExpect(status().isCreated());
        return mvc.perform(post("/api/auth/verify-email")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("email", text(email), "code", text(lastVerificationCode()))))
                .andExpect(status().isOk())
                .andReturn();
    }

    private Cookie loginCookie(String email, String password) throws Exception {
        MvcResult result = mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("email", text(email), "password", text(password))))
                .andExpect(status().isOk())
                .andReturn();
        return result.getResponse().getCookie("shopco_token");
    }

    @Test
    void registerEmailsACodeAndVerifyingSetsHttpOnlyCookie() throws Exception {
        mvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("name", text("Jamie Rivera"), "email", text("Jamie@Example.com"), "password", text(PASSWORD))))
                .andExpect(status().isCreated())
                .andExpect(header().doesNotExist("Set-Cookie"));
        assertThat(lastEmail()).contains("Verify your email", "SHOP", "#000000");

        // Not verified yet: the password alone is not enough.
        mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("email", text("jamie@example.com"), "password", text(PASSWORD))))
                .andExpect(status().isForbidden());
        mvc.perform(post("/api/auth/verify-email")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("email", text("jamie@example.com"), "code", text("000000"))))
                .andExpect(status().isBadRequest());

        mvc.perform(post("/api/auth/verify-email")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("email", text("jamie@example.com"), "code", text(lastVerificationCode()))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("jamie@example.com"))
                .andExpect(jsonPath("$.provider").value("password"))
                .andExpect(header().string("Set-Cookie", containsString("HttpOnly")))
                .andExpect(header().string("Set-Cookie", containsString("SameSite=Lax")))
                .andExpect(jsonPath("$.passwordHash").doesNotExist());

        User saved = users.findByEmail("jamie@example.com").orElseThrow();
        assertThat(saved.getPasswordHash()).startsWith("$2").isNotEqualTo(PASSWORD);
    }

    @Test
    void registerReportsMailOutageAndCanBeRetried() throws Exception {
        doThrow(new MailSendException("SMTP unreachable")).when(mailSender).send(any(MimeMessage.class));
        mvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("name", text("Jamie Rivera"), "email", text("jamie@example.com"), "password", text(PASSWORD))))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.message").value(containsString("couldn't send the email")));
        // Nothing was saved, so the same email can register once mail works again.
        assertThat(users.findByEmail("jamie@example.com")).isEmpty();

        reset(mailSender);
        stubMailSender();
        register("jamie@example.com");
        assertThat(users.findByEmail("jamie@example.com").orElseThrow().getEmailVerified()).isTrue();
    }

    @Test
    void registerRejectsWeakPasswordAndBadEmail() throws Exception {
        mvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("name", text("J"), "email", text("not-an-email"), "password", text("weakpass"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Validation failed"))
                .andExpect(jsonPath("$.errors.email").exists())
                .andExpect(jsonPath("$.errors.password").exists());
    }

    @Test
    void registerRejectsDuplicateEmail() throws Exception {
        register("jamie@example.com");
        mvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("name", text("Other"), "email", text("JAMIE@example.com"), "password", text(PASSWORD))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.errors.email").exists());
    }

    @Test
    void loginSucceedsAndFailsWithTheSameMessage() throws Exception {
        register("jamie@example.com");
        assertThat(loginCookie("jamie@example.com", PASSWORD)).isNotNull();

        for (String email : new String[] {"jamie@example.com", "nobody@example.com"}) {
            mvc.perform(post("/api/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(json("email", text(email), "password", text("Wrong1234"))))
                    .andExpect(status().isUnauthorized())
                    .andExpect(jsonPath("$.message").value("Incorrect email or password."));
        }
    }

    @Test
    void repeatedFailuresAreRateLimited() throws Exception {
        register("limited@example.com");
        for (int i = 0; i < 3; i++) {
            mvc.perform(post("/api/auth/login")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(json("email", text("limited@example.com"), "password", text("Wrong1234"))))
                    .andExpect(status().isUnauthorized());
        }
        mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("email", text("limited@example.com"), "password", text(PASSWORD))))
                .andExpect(status().isTooManyRequests());
    }

    @Test
    void meNeedsAValidCookie() throws Exception {
        register("jamie@example.com");
        Cookie cookie = loginCookie("jamie@example.com", PASSWORD);

        mvc.perform(get("/api/auth/me")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/auth/me").cookie(new Cookie("shopco_token", "garbage")))
                .andExpect(status().isUnauthorized());
        mvc.perform(get("/api/auth/me").cookie(cookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Jamie Rivera"));
    }

    @Test
    void staleCookieDoesNotBlockLoggingInAgain() throws Exception {
        register("jamie@example.com");
        mvc.perform(post("/api/auth/login")
                        .cookie(new Cookie("shopco_token", "garbage"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("email", text("jamie@example.com"), "password", text(PASSWORD))))
                .andExpect(status().isOk());
    }

    @Test
    void updateNameAndLogout() throws Exception {
        register("jamie@example.com");
        Cookie cookie = loginCookie("jamie@example.com", PASSWORD);

        mvc.perform(patch("/api/auth/me")
                        .cookie(cookie)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("name", text("Jamie R."))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Jamie R."));

        mvc.perform(post("/api/auth/logout"))
                .andExpect(status().isOk())
                .andExpect(header().string("Set-Cookie", containsString("Max-Age=0")));
    }

    @Test
    void googleLoginCreatesAccountAndLinksExistingEmail() throws Exception {
        when(googleVerifier.verify(anyString()))
                .thenReturn(new GoogleIdentity("google-sub-1", "alex@gmail.com", "Alex Morgan"));
        mvc.perform(post("/api/auth/google")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("credential", text("any-token"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.provider").value("google"))
                .andExpect(header().string("Set-Cookie", containsString("HttpOnly")));
        assertThat(users.findByGoogleSub("google-sub-1")).isPresent();

        register("jamie@example.com");
        when(googleVerifier.verify(anyString()))
                .thenReturn(new GoogleIdentity("google-sub-2", "jamie@example.com", "Jamie"));
        mvc.perform(post("/api/auth/google")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("credential", text("any-token"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.provider").value("password"));
        assertThat(users.findByEmail("jamie@example.com").orElseThrow().getGoogleSub()).isEqualTo("google-sub-2");
        assertThat(users.count()).isEqualTo(2);
    }

    @Test
    void forgotPasswordAlwaysAnswersTheSameWay() throws Exception {
        register("jamie@example.com");
        for (String email : new String[] {"jamie@example.com", "nobody@example.com"}) {
            mvc.perform(post("/api/auth/forgot-password")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(json("email", text(email))))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.message", not(containsString("nobody"))));
        }
        assertThat(resetTokens.count()).isEqualTo(1);
        assertThat(lastEmail()).contains("Reset your password", "/reset-password?token=");
    }

    @Test
    void resetPasswordWorksOnceAndRejectsExpiredTokens() throws Exception {
        register("jamie@example.com");
        User user = users.findByEmail("jamie@example.com").orElseThrow();
        resetTokens.save(PasswordResetToken.builder()
                .user(user)
                .tokenHash(PasswordResetService.hash("good-token"))
                .expiresAt(Instant.now().plus(10, ChronoUnit.MINUTES))
                .build());
        resetTokens.save(PasswordResetToken.builder()
                .user(user)
                .tokenHash(PasswordResetService.hash("old-token"))
                .expiresAt(Instant.now().minus(1, ChronoUnit.MINUTES))
                .build());

        mvc.perform(post("/api/auth/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("token", text("old-token"), "password", text("Brand9New"))))
                .andExpect(status().isBadRequest());

        mvc.perform(post("/api/auth/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("token", text("good-token"), "password", text("Brand9New"))))
                .andExpect(status().isOk());
        mvc.perform(post("/api/auth/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("token", text("good-token"), "password", text("Another9Pass"))))
                .andExpect(status().isBadRequest());

        assertThat(loginCookie("jamie@example.com", "Brand9New")).isNotNull();
        mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("email", text("jamie@example.com"), "password", text(PASSWORD))))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void changePasswordNeedsLoginAndTheCurrentPassword() throws Exception {
        register("jamie@example.com");
        Cookie cookie = loginCookie("jamie@example.com", PASSWORD);

        mvc.perform(post("/api/auth/change-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("currentPassword", text(PASSWORD), "newPassword", text("Brand9New"))))
                .andExpect(status().isUnauthorized());

        mvc.perform(post("/api/auth/change-password")
                        .cookie(cookie)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("currentPassword", text("Wrong1234"), "newPassword", text("Brand9New"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.currentPassword").exists());

        mvc.perform(post("/api/auth/change-password")
                        .cookie(cookie)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("currentPassword", text(PASSWORD), "newPassword", text("weak"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.newPassword").exists());

        mvc.perform(post("/api/auth/change-password")
                        .cookie(cookie)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("currentPassword", text(PASSWORD), "newPassword", text("Brand9New"))))
                .andExpect(status().isOk());

        assertThat(loginCookie("jamie@example.com", "Brand9New")).isNotNull();
        mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("email", text("jamie@example.com"), "password", text(PASSWORD))))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void googleOnlyAccountCanSetAPasswordWithoutTheCurrentOne() throws Exception {
        when(googleVerifier.verify(anyString()))
                .thenReturn(new GoogleIdentity("google-sub-9", "sam@gmail.com", "Sam Lee"));
        MvcResult google = mvc.perform(post("/api/auth/google")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("credential", text("any-token"))))
                .andExpect(status().isOk())
                .andReturn();

        mvc.perform(post("/api/auth/change-password")
                        .cookie(google.getResponse().getCookie("shopco_token"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("newPassword", text("Brand9New"))))
                .andExpect(status().isOk());

        assertThat(loginCookie("sam@gmail.com", "Brand9New")).isNotNull();
    }

    @Test
    void statusIsPublicAndReportsTheDatabase() throws Exception {
        mvc.perform(get("/api/status"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ok"))
                .andExpect(jsonPath("$.database").value("up"));
    }
}
