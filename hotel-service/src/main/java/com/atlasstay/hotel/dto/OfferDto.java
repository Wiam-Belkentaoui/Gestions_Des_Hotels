package com.atlasstay.hotel.dto;

import com.atlasstay.hotel.entity.Offer;
import com.atlasstay.hotel.entity.OfferStatus;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record OfferDto(
        Long id,
        Long hotelId,
        String hotelName,
        String hotelCity,
        String hotelRegion,
        int hotelStars,
        String hotelImageUrl,
        String title,
        String description,
        BigDecimal originalPrice,
        BigDecimal discountedPrice,
        LocalDate startDate,
        LocalDate expirationDate,
        OfferStatus status,
        long viewsCount,
        long bookingsCount,
        LocalDateTime createdAt
) {
    public static OfferDto from(Offer o) {
        return new OfferDto(
                o.getId(),
                o.getHotel().getId(),
                o.getHotel().getName(),
                o.getHotel().getCity(),
                o.getHotel().getRegion(),
                o.getHotel().getStars(),
                o.getHotel().getImageUrl(),
                o.getTitle(),
                o.getDescription(),
                o.getOriginalPrice(),
                o.getDiscountedPrice(),
                o.getStartDate(),
                o.getExpirationDate(),
                o.getStatus(),
                o.getViewsCount(),
                o.getBookingsCount(),
                o.getCreatedAt()
        );
    }
}
