package com.methum.shopco;

import static org.mockito.Mockito.atLeastOnce;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import jakarta.mail.Multipart;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.junit.jupiter.api.BeforeEach;
import org.mockito.ArgumentCaptor;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

/** Runs the whole application against an in-memory H2 database, so tests never need Docker, SMTP or the .env file. */
@SpringBootTest(
        properties = {
            "spring.config.import=optional:file:./no-such-env-file",
            "spring.datasource.url=jdbc:h2:mem:shopco-test;MODE=MySQL;DB_CLOSE_DELAY=-1",
            "spring.datasource.username=sa",
            "spring.datasource.password=",
            "spring.jpa.hibernate.ddl-auto=create-drop",
            "app.auth.jwt-secret=dGVzdC1zZWNyZXQtdGVzdC1zZWNyZXQtdGVzdC1zZWNyZXQtdGVzdC1zZWNyZXQ=",
            "app.auth.google-client-id=test-client-id",
            "app.auth.mail-from=SHOP.CO <no-reply@example.com>",
            "app.auth.max-failed-logins=3"
        })
@AutoConfigureMockMvc
public abstract class AbstractIntegrationTest {

    /** Emails are built for real but never sent. */
    @MockitoBean protected JavaMailSender mailSender;

    @BeforeEach
    void stubMailSender() {
        when(mailSender.createMimeMessage()).thenAnswer(invocation -> new MimeMessage((Session) null));
    }

    /** The plain-text and HTML bodies of the last email the application sent. */
    protected String lastEmail() throws Exception {
        ArgumentCaptor<MimeMessage> sent = ArgumentCaptor.forClass(MimeMessage.class);
        verify(mailSender, atLeastOnce()).send(sent.capture());
        StringBuilder text = new StringBuilder();
        collectText(sent.getValue().getContent(), text);
        return text.toString();
    }

    /** The 6-digit code from the last verification email. */
    protected String lastVerificationCode() throws Exception {
        Matcher code = Pattern.compile("code is (\\d{6})").matcher(lastEmail());
        if (!code.find()) throw new AssertionError("No verification code in the last email");
        return code.group(1);
    }

    private static void collectText(Object content, StringBuilder text) throws Exception {
        if (content instanceof String part) {
            text.append(part).append('\n');
        } else if (content instanceof Multipart parts) {
            for (int i = 0; i < parts.getCount(); i++) collectText(parts.getBodyPart(i).getContent(), text);
        }
    }
}
