package com.methum.shopco.dto.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class UpdateProfileRequest {

    @NotBlank(message = "Please enter your full name.")
    @Size(max = 60, message = "Name must be 60 characters or fewer.")
    private String name;
}
