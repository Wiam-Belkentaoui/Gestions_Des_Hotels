package com.atlasstay.hotel.repository;

import com.atlasstay.hotel.entity.Offer;
import com.atlasstay.hotel.entity.OfferStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface OfferRepository extends JpaRepository<Offer, Long> {

    List<Offer> findByHotelIdOrderByCreatedAtDesc(Long hotelId);

    List<Offer> findByHotelOwnerIdOrderByCreatedAtDesc(Long ownerId);

    List<Offer> findByStatusAndExpirationDateBefore(OfferStatus status, LocalDate date);

    @Query("""
            SELECT o FROM Offer o
            JOIN o.hotel h
            WHERE o.status = :status
              AND (:hotelId IS NULL OR h.id = :hotelId)
              AND (:city IS NULL OR LOWER(h.city) LIKE LOWER(CONCAT('%', :city, '%')))
              AND (:region IS NULL OR LOWER(h.region) LIKE LOWER(CONCAT('%', :region, '%')))
              AND (:minStars IS NULL OR h.stars >= :minStars)
              AND (:maxPrice IS NULL OR o.discountedPrice <= :maxPrice)
            ORDER BY o.expirationDate ASC
            """)
    List<Offer> searchOffers(
            @Param("status") OfferStatus status,
            @Param("hotelId") Long hotelId,
            @Param("city") String city,
            @Param("region") String region,
            @Param("minStars") Integer minStars,
            @Param("maxPrice") BigDecimal maxPrice
    );
}
