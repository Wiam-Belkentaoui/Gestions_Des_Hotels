package com.atlasstay.hotel.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record HotelRequest(
        @NotBlank String name,
        @NotBlank String city,
        @NotBlank String region,
        @NotBlank String address,
        String description,
        @Min(1) @Max(5) int stars,
        @NotNull @DecimalMin("0.01") BigDecimal pricePerNight,
        @Min(1) int totalRooms,
        @Min(0) Integer availableRooms,
        String imageUrl,
        String amenities
) {}
