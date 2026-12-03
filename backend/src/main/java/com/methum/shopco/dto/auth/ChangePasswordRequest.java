package com.methum.shopco.dto.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class ChangePasswordRequest {

    /** Required when the account already has a password; Google-only accounts can leave it empty. */
    private String currentPassword;

    @NotBlank(message = "Please create a password.")
    @Size(min = 8, max = 72, message = "Password must be 8 to 72 characters.")
    @Pattern(
            regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).*$",
            message = "Use upper and lower case letters and a number.")
    private String newPassword;
}
