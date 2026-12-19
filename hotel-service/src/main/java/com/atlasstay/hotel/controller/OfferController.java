package com.atlasstay.hotel.controller;

import com.atlasstay.hotel.dto.OfferDto;
import com.atlasstay.hotel.dto.OfferRequest;
import com.atlasstay.hotel.security.UserPrincipal;
import com.atlasstay.hotel.service.OfferService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/offers")
public class OfferController {

    private final OfferService offerService;

    public OfferController(OfferService offerService) {
        this.offerService = offerService;
    }

    @GetMapping
    public ResponseEntity<List<OfferDto>> listActiveOffers(
            @RequestParam(required = false) Long hotelId,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String region,
            @RequestParam(required = false) Integer minStars,
            @RequestParam(required = false) BigDecimal maxPrice) {
        return ResponseEntity.ok(offerService.searchActiveOffers(hotelId, city, region, minStars, maxPrice));
    }

    @GetMapping("/my-offers")
    public ResponseEntity<List<OfferDto>> getMyOffers(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(offerService.getOffersByOwner(principal.userId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<OfferDto> getOffer(@PathVariable Long id) {
        return ResponseEntity.ok(offerService.getOfferById(id));
    }

    @PostMapping("/hotel/{hotelId}")
    public ResponseEntity<OfferDto> createOffer(
            @PathVariable Long hotelId,
            @Valid @RequestBody OfferRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(offerService.createOffer(hotelId, request, principal.userId()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<OfferDto> updateOffer(
            @PathVariable Long id,
            @Valid @RequestBody OfferRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(offerService.updateOffer(id, request, principal.userId()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteOffer(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        offerService.deleteOffer(id, principal.userId());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/view")
    public ResponseEntity<OfferDto> recordView(@PathVariable Long id) {
        return ResponseEntity.ok(offerService.incrementViews(id));
    }
}
