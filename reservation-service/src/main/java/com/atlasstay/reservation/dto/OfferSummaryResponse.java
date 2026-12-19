package com.atlasstay.reservation.dto;

import java.math.BigDecimal;

public record OfferSummaryResponse(
        Long id,
        Long hotelId,
        String title,
        BigDecimal discountedPrice,
        String status
) {}
