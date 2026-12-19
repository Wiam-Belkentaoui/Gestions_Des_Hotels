package com.atlasstay.reservation.dto;

import com.atlasstay.reservation.entity.Reservation;
import com.atlasstay.reservation.entity.ReservationStatus;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record ReservationDto(
        Long id,
        Long clientId,
        String clientEmail,
        Long hotelId,
        String hotelName,
        String hotelCity,
        Long offerId,
        LocalDate checkInDate,
        LocalDate checkOutDate,
        int guests,
        int rooms,
        BigDecimal unitPricePerNight,
        BigDecimal totalPrice,
        ReservationStatus status,
        String specialRequests,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    public static ReservationDto from(Reservation r) {
        return new ReservationDto(
                r.getId(), r.getClientId(), r.getClientEmail(), r.getHotelId(),
                r.getHotelName(), r.getHotelCity(), r.getOfferId(), r.getCheckInDate(),
                r.getCheckOutDate(), r.getGuests(), r.getRooms(), r.getUnitPricePerNight(),
                r.getTotalPrice(), r.getStatus(), r.getSpecialRequests(),
                r.getCreatedAt(), r.getUpdatedAt()
        );
    }
}
