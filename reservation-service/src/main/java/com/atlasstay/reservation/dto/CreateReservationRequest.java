package com.atlasstay.reservation.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record CreateReservationRequest(
        @NotNull Long hotelId,
        Long offerId,
        @NotNull LocalDate checkInDate,
        @NotNull LocalDate checkOutDate,
        @Min(1) int guests,
        @Min(1) int rooms,
        String specialRequests
) {}
