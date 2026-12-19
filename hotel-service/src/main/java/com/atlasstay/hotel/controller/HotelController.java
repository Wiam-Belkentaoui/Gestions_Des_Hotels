package com.atlasstay.hotel.controller;

import com.atlasstay.hotel.dto.AvailabilityResponse;
import com.atlasstay.hotel.dto.HotelDto;
import com.atlasstay.hotel.dto.HotelRequest;
import com.atlasstay.hotel.dto.HotelierStatsResponse;
import com.atlasstay.hotel.security.UserPrincipal;
import com.atlasstay.hotel.service.HotelService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/hotels")
public class HotelController {

    private final HotelService hotelService;

    public HotelController(HotelService hotelService) {
        this.hotelService = hotelService;
    }

    @GetMapping
    public ResponseEntity<List<HotelDto>> listHotels(
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String region,
            @RequestParam(required = false) Integer minStars,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Integer minRooms) {
        return ResponseEntity.ok(hotelService.searchHotels(city, region, minStars, minPrice, maxPrice, minRooms));
    }

    @GetMapping("/search")
    public ResponseEntity<List<HotelDto>> searchHotels(
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String region,
            @RequestParam(required = false) Integer minStars,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) Integer minRooms) {
        return ResponseEntity.ok(hotelService.searchHotels(city, region, minStars, minPrice, maxPrice, minRooms));
    }

    @GetMapping("/my-hotels")
    public ResponseEntity<List<HotelDto>> getMyHotels(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(hotelService.getHotelsByOwner(principal.userId()));
    }

    @GetMapping("/stats/me")
    public ResponseEntity<HotelierStatsResponse> getMyStats(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(hotelService.getOwnerStats(principal.userId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<HotelDto> getHotel(@PathVariable Long id) {
        return ResponseEntity.ok(hotelService.getHotelById(id));
    }

    @PostMapping
    public ResponseEntity<HotelDto> createHotel(
            @Valid @RequestBody HotelRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(hotelService.createHotel(request, principal.userId()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<HotelDto> updateHotel(
            @PathVariable Long id,
            @Valid @RequestBody HotelRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(hotelService.updateHotel(id, request, principal.userId()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteHotel(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        hotelService.deleteHotel(id, principal.userId());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/availability")
    public ResponseEntity<AvailabilityResponse> checkAvailability(
            @PathVariable Long id,
            @RequestParam(required = false) String checkIn,
            @RequestParam(required = false) String checkOut,
            @RequestParam(defaultValue = "1") int rooms) {
        return ResponseEntity.ok(hotelService.checkAvailability(id, rooms));
    }

    @PostMapping("/{id}/rooms/reserve")
    public ResponseEntity<AvailabilityResponse> reserveRooms(
            @PathVariable Long id,
            @RequestParam(defaultValue = "1") int rooms) {
        return ResponseEntity.ok(hotelService.reserveRooms(id, rooms));
    }

    @PostMapping("/{id}/rooms/release")
    public ResponseEntity<AvailabilityResponse> releaseRooms(
            @PathVariable Long id,
            @RequestParam(defaultValue = "1") int rooms) {
        return ResponseEntity.ok(hotelService.releaseRooms(id, rooms));
    }
}
