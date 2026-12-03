package com.methum.shopco.dto.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class VerifyEmailRequest {
    @NotBlank @Email
    private String email;
    @NotBlank @Pattern(regexp = "\\d{6}", message = "Enter the six-digit code.")
    private String code;
}
