package com.methum.shopco.dto.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class LoginRequest {

    @NotBlank(message = "Please fill in your email address first.")
    @Email(message = "Please enter a valid email address that includes @.")
    private String email;

    @NotBlank(message = "Please enter your password.")
    private String password;

    private boolean remember = true;
}
