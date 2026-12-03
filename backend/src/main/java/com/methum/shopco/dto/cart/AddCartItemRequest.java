package com.methum.shopco.dto.cart;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class AddCartItemRequest {

    @NotNull(message = "Missing product.")
    private Long productId;

    @NotBlank(message = "Please choose a size.")
    @Size(max = 20)
    private String size;

    @NotBlank(message = "Please choose a color.")
    @Size(max = 30)
    private String color;

    @Min(value = 1, message = "Quantity must be at least 1.")
    @Max(value = 10, message = "You can add at most 10 of the same item.")
    private int quantity = 1;
}
