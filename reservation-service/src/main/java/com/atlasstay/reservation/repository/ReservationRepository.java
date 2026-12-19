package com.atlasstay.reservation.repository;

import com.atlasstay.reservation.entity.Reservation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    List<Reservation> findByClientIdOrderByCreatedAtDesc(Long clientId);

    List<Reservation> findByHotelIdOrderByCreatedAtDesc(Long hotelId);

    @Query("SELECT DISTINCT r.clientId FROM Reservation r WHERE r.hotelId = :hotelId")
    List<Long> findDistinctClientIdsByHotelId(@Param("hotelId") Long hotelId);
}
