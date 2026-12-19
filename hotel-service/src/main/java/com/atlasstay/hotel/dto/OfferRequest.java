package com.atlasstay.hotel.dto;

import com.atlasstay.hotel.entity.OfferStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;

public record OfferRequest(
        @NotBlank String title,
        String description,
        @NotNull @DecimalMin("0.01") BigDecimal originalPrice,
        @NotNull @DecimalMin("0.01") BigDecimal discountedPrice,
        @NotNull LocalDate startDate,
        @NotNull LocalDate expirationDate,
        OfferStatus status
) {}
