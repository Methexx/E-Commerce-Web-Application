package com.methum.shopco.config;

import java.time.Duration;
import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

/** Settings under {@code app.auth.*}; secrets come from the environment. */
@Getter
@Setter
@ConfigurationProperties(prefix = "app.auth")
public class AuthProperties {

    /** Base64 encoded HMAC key, at least 32 bytes once decoded. */
    private String jwtSecret = "";
    private String googleClientId = "";
    private String cookieName = "shopco_token";
    private boolean cookieSecure = false;
    private String cookieSameSite = "Lax";
    private Duration tokenTtl = Duration.ofDays(7);
    private Duration rememberTtl = Duration.ofDays(30);
    private Duration resetTokenTtl = Duration.ofMinutes(30);
    private String frontendUrl = "http://localhost:3000";
    private String mailMode = "log";
    private String mailFrom = "";
    private int maxFailedLogins = 5;
    private Duration lockoutWindow = Duration.ofMinutes(15);
}
