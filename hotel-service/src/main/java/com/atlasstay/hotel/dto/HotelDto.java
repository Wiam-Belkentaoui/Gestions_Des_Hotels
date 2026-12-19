package com.atlasstay.hotel.dto;

import com.atlasstay.hotel.entity.Hotel;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record HotelDto(
        Long id,
        String name,
        String city,
        String region,
        String address,
        String description,
        int stars,
        BigDecimal pricePerNight,
        int totalRooms,
        int availableRooms,
        String imageUrl,
        String amenities,
        Long ownerId,
        LocalDateTime createdAt
) {
    public static HotelDto from(Hotel h) {
        return new HotelDto(h.getId(), h.getName(), h.getCity(), h.getRegion(), h.getAddress(),
                h.getDescription(), h.getStars(), h.getPricePerNight(), h.getTotalRooms(),
                h.getAvailableRooms(), h.getImageUrl(), h.getAmenities(), h.getOwnerId(), h.getCreatedAt());
    }
}
