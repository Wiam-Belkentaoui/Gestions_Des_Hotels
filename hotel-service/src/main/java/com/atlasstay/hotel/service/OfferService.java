package com.atlasstay.hotel.service;

import com.atlasstay.hotel.dto.OfferDto;
import com.atlasstay.hotel.dto.OfferRequest;
import com.atlasstay.hotel.entity.Hotel;
import com.atlasstay.hotel.entity.Offer;
import com.atlasstay.hotel.entity.OfferStatus;
import com.atlasstay.hotel.repository.OfferRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@Service
public class OfferService {

    private final OfferRepository offerRepository;
    private final HotelService hotelService;

    public OfferService(OfferRepository offerRepository, HotelService hotelService) {
        this.offerRepository = offerRepository;
        this.hotelService = hotelService;
    }

    public List<OfferDto> searchActiveOffers(Long hotelId, String city, String region,
                                             Integer minStars, BigDecimal maxPrice) {
        String c = (city != null && !city.isBlank()) ? city.trim() : null;
        String r = (region != null && !region.isBlank()) ? region.trim() : null;
        return offerRepository.searchOffers(OfferStatus.ACTIVE, hotelId, c, r, minStars, maxPrice)
                .stream()
                .map(OfferDto::from)
                .toList();
    }

    public List<OfferDto> getOffersByOwner(Long ownerId) {
        return offerRepository.findByHotelOwnerIdOrderByCreatedAtDesc(ownerId)
                .stream()
                .map(OfferDto::from)
                .toList();
    }

    public OfferDto getOfferById(Long id) {
        return OfferDto.from(findOffer(id));
    }

    @Transactional
    public OfferDto createOffer(Long hotelId, OfferRequest req, Long ownerId) {
        if (req.expirationDate().isBefore(req.startDate())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "La date d'expiration doit être postérieure à la date de début.");
        }
        Hotel hotel = hotelService.findHotel(hotelId);
        hotelService.verifyOwner(hotel, ownerId);

        Offer offer = new Offer(
                hotel,
                req.title().trim(),
                req.description(),
                req.originalPrice(),
                req.discountedPrice(),
                req.startDate(),
                req.expirationDate(),
                req.status() != null ? req.status() : OfferStatus.ACTIVE,
                0L,
                0L
        );
        return OfferDto.from(offerRepository.save(offer));
    }

    @Transactional
    public OfferDto updateOffer(Long id, OfferRequest req, Long ownerId) {
        Offer offer = findOffer(id);
        hotelService.verifyOwner(offer.getHotel(), ownerId);

        offer.setTitle(req.title().trim());
        offer.setDescription(req.description());
        offer.setOriginalPrice(req.originalPrice());
        offer.setDiscountedPrice(req.discountedPrice());
        offer.setStartDate(req.startDate());
        offer.setExpirationDate(req.expirationDate());
        if (req.status() != null) {
            offer.setStatus(req.status());
        }
        return OfferDto.from(offerRepository.save(offer));
    }

    @Transactional
    public void deleteOffer(Long id, Long ownerId) {
        Offer offer = findOffer(id);
        hotelService.verifyOwner(offer.getHotel(), ownerId);
        offerRepository.delete(offer);
    }

    @Transactional
    public OfferDto incrementViews(Long id) {
        Offer offer = findOffer(id);
        offer.setViewsCount(offer.getViewsCount() + 1);
        return OfferDto.from(offerRepository.save(offer));
    }

    private Offer findOffer(Long id) {
        return offerRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Offre introuvable."));
    }
}
