package com.atlasstay.hotel.dto;

import java.util.List;

public record HotelierStatsResponse(
        long totalHotels,
        long totalOffers,
        long activeOffers,
        long expiredOffers,
        long totalViews,
        long totalBookings,
        double conversionRate,
        List<OfferDto> offers
) {}
