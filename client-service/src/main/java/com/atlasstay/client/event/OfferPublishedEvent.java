package com.atlasstay.client.event;

import java.math.BigDecimal;
import java.time.LocalDate;

public record OfferPublishedEvent(
        Long offerId,
        Long hotelId,
        String hotelName,
        String city,
        String title,
        BigDecimal discountedPrice,
        LocalDate expirationDate
) {}
