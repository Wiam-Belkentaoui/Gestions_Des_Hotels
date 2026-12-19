package com.atlasstay.reservation.event;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ReservationEvent(
        Long reservationId,
        Long clientId,
        Long hotelId,
        String hotelName,
        Long offerId,
        String status,
        LocalDate checkInDate,
        LocalDate checkOutDate,
        BigDecimal totalPrice
) {}
