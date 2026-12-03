package com.methum.shopco.controller;

import com.methum.shopco.dto.auth.MessageResponse;
import com.methum.shopco.entity.NewsletterSubscriber;
import com.methum.shopco.exception.ApiException;
import com.methum.shopco.repository.NewsletterSubscriberRepository;
import com.methum.shopco.service.AuthMailService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@RestController
@RequiredArgsConstructor
public class NewsletterController {

    private final NewsletterSubscriberRepository subscribers;
    private final AuthMailService mail;

    @Getter
    @Setter
    @NoArgsConstructor
    public static class SubscribeRequest {

        @NotBlank(message = "Please fill in your email address first.")
        @Email(message = "Please enter a valid email address that includes @.")
        @Size(max = 254)
        private String email;
    }

    @PostMapping("/api/newsletter")
    @ResponseStatus(HttpStatus.CREATED)
    public MessageResponse subscribe(@Valid @RequestBody SubscribeRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        if (subscribers.existsByEmail(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "This email is already subscribed.", "email");
        }
        try {
            NewsletterSubscriber subscriber = new NewsletterSubscriber();
            subscriber.setEmail(email);
            subscribers.save(subscriber);
        } catch (DataIntegrityViolationException ex) {
            throw new ApiException(HttpStatus.CONFLICT, "This email is already subscribed.", "email");
        }
        try {
            mail.sendNewsletterWelcome(email);
        } catch (RuntimeException ex) {
            // The subscription is saved either way; a mail outage should not turn it into an error.
            log.warn("Could not send the newsletter welcome email to {}", email, ex);
        }
        return new MessageResponse("Thanks for subscribing!");
    }
}
