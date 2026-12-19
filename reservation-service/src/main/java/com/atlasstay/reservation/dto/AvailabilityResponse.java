package com.atlasstay.reservation.dto;

import java.math.BigDecimal;

public record AvailabilityResponse(
        boolean available,
        int availableRooms,
        BigDecimal pricePerNight,
        String hotelName,
        String city
) {}
