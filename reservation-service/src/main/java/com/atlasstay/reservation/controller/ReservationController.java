package com.atlasstay.reservation.controller;

import com.atlasstay.reservation.dto.CreateReservationRequest;
import com.atlasstay.reservation.dto.ReservationDto;
import com.atlasstay.reservation.dto.UpdateReservationRequest;
import com.atlasstay.reservation.security.UserPrincipal;
import com.atlasstay.reservation.service.ReservationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reservations")
public class ReservationController {

    private final ReservationService reservationService;

    public ReservationController(ReservationService reservationService) {
        this.reservationService = reservationService;
    }

    @PostMapping
    public ResponseEntity<ReservationDto> createReservation(
            @Valid @RequestBody CreateReservationRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reservationService.createReservation(request, principal));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ReservationDto> updateReservation(
            @PathVariable Long id,
            @Valid @RequestBody UpdateReservationRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(reservationService.updateReservation(id, request, principal));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<ReservationDto> cancelReservation(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(reservationService.cancelReservation(id, principal));
    }

    @GetMapping("/my")
    public ResponseEntity<List<ReservationDto>> getMyReservations(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(reservationService.getMyReservations(principal.userId()));
    }

    @GetMapping("/client/{clientId}")
    public ResponseEntity<List<ReservationDto>> getClientReservations(@PathVariable Long clientId) {
        return ResponseEntity.ok(reservationService.getMyReservations(clientId));
    }

    @GetMapping("/hotel/{hotelId}")
    public ResponseEntity<List<ReservationDto>> getHotelReservations(@PathVariable Long hotelId) {
        return ResponseEntity.ok(reservationService.getReservationsByHotel(hotelId));
    }

    @GetMapping("/hotel/{hotelId}/clients")
    public ResponseEntity<List<Long>> getHotelClients(@PathVariable Long hotelId) {
        return ResponseEntity.ok(reservationService.getClientIdsByHotel(hotelId));
    }
}
