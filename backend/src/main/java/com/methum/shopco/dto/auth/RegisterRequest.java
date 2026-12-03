package com.methum.shopco.dto.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class RegisterRequest {

    @NotBlank(message = "Please enter your full name.")
    @Size(max = 60, message = "Name must be 60 characters or fewer.")
    private String name;

    @NotBlank(message = "Please fill in your email address first.")
    @Email(message = "Please enter a valid email address that includes @.")
    @Size(max = 254)
    private String email;

    @NotBlank(message = "Please create a password.")
    @Size(min = 8, max = 72, message = "Password must be 8 to 72 characters.")
    @Pattern(
            regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).*$",
            message = "Use upper and lower case letters and a number.")
    private String password;
}
