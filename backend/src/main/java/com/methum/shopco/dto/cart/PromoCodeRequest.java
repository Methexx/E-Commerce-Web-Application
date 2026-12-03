package com.methum.shopco.dto.cart;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class PromoCodeRequest {

    @NotBlank(message = "Please enter a promo code.")
    @Size(max = 30)
    private String code;
}
