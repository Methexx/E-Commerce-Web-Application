package com.methum.shopco.service;

import com.methum.shopco.config.AuthProperties;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

/** Sends the account emails. Every message uses one black, colourful layout (see {@link #layout}). */
@Service
@RequiredArgsConstructor
public class AuthMailService {

    private static final String RAINBOW =
            "linear-gradient(90deg,#ff0080 0%,#7928ca 33%,#0070f3 66%,#00dfd8 100%)";

    private final JavaMailSender mailSender;
    private final AuthProperties properties;

    public void sendVerificationCode(String recipient, String code) {
        if (!code.matches("\\d{6}")) throw new IllegalArgumentException("Invalid verification code");
        String content = """
                <p style="margin:0 0 10px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#00dfd8;">Account verification</p>
                <h1 style="margin:0 0 14px;font-size:30px;line-height:1.2;color:#ffffff;">Verify your email</h1>
                <p style="margin:0 0 26px;font-size:15px;line-height:1.6;color:#a1a1a1;">Enter this code to finish setting up your SHOP.CO account.</p>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td bgcolor="#7928ca" style="padding:2px;border-radius:10px;background:{{rainbow}};">
                <div style="padding:22px;text-align:center;background:#0a0a0a;border-radius:8px;">
                <span style="font-family:'SFMono-Regular',Consolas,monospace;font-size:34px;font-weight:700;letter-spacing:8px;color:#ffffff;">{{code}}</span>
                </div></td></tr></table>
                <p style="margin:14px 0 0;font-size:13px;line-height:1.5;color:#a1a1a1;">This code expires in 10 minutes. Never share it with anyone.</p>
                """.replace("{{rainbow}}", RAINBOW).replace("{{code}}", code);
        deliver(recipient, "Your SHOP.CO verification code", layout(content,
                "If you didn't create a SHOP.CO account, you can safely ignore this email."),
                "Your SHOP.CO verification code is " + code
                        + ". It expires in 10 minutes. If you didn't request it, ignore this email.");
    }

    public void sendPasswordReset(String recipient, String link) {
        String safeLink = link.replace("\"", "%22").replace("<", "%3C").replace(">", "%3E");
        String content = """
                <p style="margin:0 0 10px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#ff0080;">Password reset</p>
                <h1 style="margin:0 0 14px;font-size:30px;line-height:1.2;color:#ffffff;">Reset your password</h1>
                <p style="margin:0 0 28px;font-size:15px;line-height:1.6;color:#a1a1a1;">We received a request to reset the password for your SHOP.CO account. Press the button to choose a new one.</p>
                <table role="presentation" cellspacing="0" cellpadding="0"><tr><td align="center" bgcolor="#7928ca" style="border-radius:8px;background:{{rainbow}};">
                <a href="{{link}}" style="display:inline-block;padding:14px 30px;font-size:15px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:8px;">Reset password</a>
                </td></tr></table>
                <p style="margin:26px 0 6px;font-size:13px;color:#a1a1a1;">Or paste this link into your browser:</p>
                <p style="margin:0;font-size:12px;line-height:1.5;word-break:break-all;color:#0070f3;">{{link}}</p>
                <p style="margin:18px 0 0;font-size:13px;color:#a1a1a1;">This link expires in 30 minutes and can be used once.</p>
                """.replace("{{rainbow}}", RAINBOW).replace("{{link}}", safeLink);
        deliver(recipient, "Reset your SHOP.CO password", layout(content,
                "If you didn't ask for a password reset, you can safely ignore this email. Your password won't change."),
                "Use this link to reset your SHOP.CO password: " + link + "\nThis link expires in 30 minutes.");
    }

    public void sendNewsletterWelcome(String recipient) {
        String shopLink = properties.getFrontendUrl() + "/shop";
        String content = """
                <p style="margin:0 0 10px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#00dfd8;">Newsletter</p>
                <h1 style="margin:0 0 14px;font-size:30px;line-height:1.2;color:#ffffff;">You're subscribed! &#127881;</h1>
                <p style="margin:0 0 26px;font-size:15px;line-height:1.6;color:#a1a1a1;">Thanks for joining the SHOP.CO newsletter. Here's what you'll get from us:</p>
                {{perks}}
                <p style="margin:26px 0 10px;font-size:14px;color:#ededed;">A little welcome gift: 20% off your next order.</p>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td bgcolor="#7928ca" style="padding:2px;border-radius:10px;background:{{rainbow}};">
                <div style="padding:18px;text-align:center;background:#0a0a0a;border-radius:8px;">
                <span style="font-family:'SFMono-Regular',Consolas,monospace;font-size:28px;font-weight:700;letter-spacing:6px;color:#ffffff;">SAVE20</span>
                <p style="margin:6px 0 0;font-size:12px;color:#a1a1a1;">Enter this code in your cart</p>
                </div></td></tr></table>
                <table role="presentation" cellspacing="0" cellpadding="0" style="margin-top:28px;"><tr><td align="center" bgcolor="#7928ca" style="border-radius:8px;background:{{rainbow}};">
                <a href="{{link}}" style="display:inline-block;padding:14px 30px;font-size:15px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:8px;">Start shopping</a>
                </td></tr></table>
                """.replace("{{perks}}",
                        perk("#ff0080", "New arrivals first", "See the latest drops before anyone else.")
                                + perk("#7928ca", "Members-only offers", "Discounts and early access to our sales.")
                                + perk("#0070f3", "Style picks every week", "Outfits and trends picked for you."))
                .replace("{{rainbow}}", RAINBOW)
                .replace("{{link}}", shopLink);
        deliver(recipient, "You're subscribed to SHOP.CO", layout(content,
                "You're receiving this because you subscribed to the SHOP.CO newsletter."),
                "Thanks for subscribing to the SHOP.CO newsletter! You'll hear about new arrivals, members-only offers"
                        + " and weekly style picks first. Welcome gift: use code SAVE20 for 20% off your next order."
                        + " Start shopping: " + shopLink);
    }

    /** One perk row with a coloured left border. */
    private static String perk(String color, String title, String text) {
        return """
                <div style="margin:0 0 10px;padding:12px 16px;background:#111111;border-left:3px solid %s;border-radius:6px;">
                <p style="margin:0 0 2px;font-size:14px;font-weight:700;color:#ffffff;">%s</p>
                <p style="margin:0;font-size:13px;color:#a1a1a1;">%s</p></div>
                """.formatted(color, title, text);
    }

    /** Black page, dark card, a colourful gradient bar on top and a quiet footer (inline CSS for email clients). */
    private static String layout(String content, String footnote) {
        return """
                <!doctype html><html><body style="margin:0;padding:0;background:#000000;color:#ededed;font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#000000" style="background:#000000;"><tr><td align="center" style="padding:48px 16px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background:#0a0a0a;border:1px solid #262626;border-radius:14px;overflow:hidden;">
                <tr><td height="5" bgcolor="#7928ca" style="height:5px;line-height:5px;font-size:0;background:{{rainbow}};">&nbsp;</td></tr>
                <tr><td style="padding:38px 34px 34px;">
                <p style="margin:0 0 34px;font-size:20px;font-weight:800;letter-spacing:3px;color:#ffffff;">SHOP<span style="color:#ff0080;">.</span>CO</p>
                {{content}}
                <p style="margin:30px 0 0;border-top:1px solid #262626;padding-top:20px;font-size:12px;line-height:1.6;color:#737373;">{{footnote}}</p>
                </td></tr></table>
                <p style="margin:22px 0 0;font-size:12px;color:#525252;">SHOP.CO &middot; Account security</p>
                </td></tr></table></body></html>
                """.replace("{{rainbow}}", RAINBOW).replace("{{content}}", content).replace("{{footnote}}", footnote);
    }

    private void deliver(String recipient, String subject, String html, String plainText) {
        if (properties.getMailFrom() == null || properties.getMailFrom().isBlank()) {
            throw new IllegalStateException("AUTH_MAIL_FROM must be configured.");
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(properties.getMailFrom());
            helper.setTo(recipient);
            helper.setSubject(subject);
            helper.setText(plainText, html);
            mailSender.send(message);
        } catch (MessagingException ex) {
            throw new IllegalStateException("Could not prepare email.", ex);
        }
    }
}
