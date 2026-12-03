package com.methum.shopco.dto.auth;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class GoogleLoginRequest {

    /** The Google ID token (JWT) returned by Google Identity Services. */
    @NotBlank(message = "Missing Google credential.")
    private String credential;
}
