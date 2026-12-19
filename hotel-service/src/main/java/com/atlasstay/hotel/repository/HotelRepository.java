package com.atlasstay.hotel.repository;

import com.atlasstay.hotel.entity.Hotel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface HotelRepository extends JpaRepository<Hotel, Long> {

    List<Hotel> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);

    @Query("""
            SELECT h FROM Hotel h
            WHERE (:city IS NULL OR LOWER(h.city) LIKE LOWER(CONCAT('%', :city, '%')))
              AND (:region IS NULL OR LOWER(h.region) LIKE LOWER(CONCAT('%', :region, '%')))
              AND (:minStars IS NULL OR h.stars >= :minStars)
              AND (:minPrice IS NULL OR h.pricePerNight >= :minPrice)
              AND (:maxPrice IS NULL OR h.pricePerNight <= :maxPrice)
              AND (:minRooms IS NULL OR h.availableRooms >= :minRooms)
            ORDER BY h.stars DESC, h.pricePerNight ASC
            """)
    List<Hotel> searchHotels(
            @Param("city") String city,
            @Param("region") String region,
            @Param("minStars") Integer minStars,
            @Param("minPrice") BigDecimal minPrice,
            @Param("maxPrice") BigDecimal maxPrice,
            @Param("minRooms") Integer minRooms
    );
}
