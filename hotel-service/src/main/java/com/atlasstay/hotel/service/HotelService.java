package com.atlasstay.hotel.service;

import com.atlasstay.hotel.dto.AvailabilityResponse;
import com.atlasstay.hotel.dto.HotelDto;
import com.atlasstay.hotel.dto.HotelRequest;
import com.atlasstay.hotel.dto.HotelierStatsResponse;
import com.atlasstay.hotel.dto.OfferDto;
import com.atlasstay.hotel.entity.Hotel;
import com.atlasstay.hotel.entity.Offer;
import com.atlasstay.hotel.entity.OfferStatus;
import com.atlasstay.hotel.repository.HotelRepository;
import com.atlasstay.hotel.repository.OfferRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@Service
public class HotelService {

    private final HotelRepository hotelRepository;
    private final OfferRepository offerRepository;

    public HotelService(HotelRepository hotelRepository, OfferRepository offerRepository) {
        this.hotelRepository = hotelRepository;
        this.offerRepository = offerRepository;
    }

    public List<HotelDto> searchHotels(String city, String region, Integer minStars,
                                       BigDecimal minPrice, BigDecimal maxPrice, Integer minRooms) {
        String c = (city != null && !city.isBlank()) ? city.trim() : null;
        String r = (region != null && !region.isBlank()) ? region.trim() : null;
        return hotelRepository.searchHotels(c, r, minStars, minPrice, maxPrice, minRooms)
                .stream()
                .map(HotelDto::from)
                .toList();
    }

    public HotelDto getHotelById(Long id) {
        return HotelDto.from(findHotel(id));
    }

    public List<HotelDto> getHotelsByOwner(Long ownerId) {
        return hotelRepository.findByOwnerIdOrderByCreatedAtDesc(ownerId)
                .stream()
                .map(HotelDto::from)
                .toList();
    }

    @Transactional
    public HotelDto createHotel(HotelRequest req, Long ownerId) {
        int available = req.availableRooms() != null ? req.availableRooms() : req.totalRooms();
        Hotel hotel = new Hotel(
                req.name().trim(),
                req.city().trim(),
                req.region().trim(),
                req.address().trim(),
                req.description(),
                req.stars(),
                req.pricePerNight(),
                req.totalRooms(),
                Math.min(available, req.totalRooms()),
                req.imageUrl(),
                req.amenities(),
                ownerId
        );
        return HotelDto.from(hotelRepository.save(hotel));
    }

    @Transactional
    public HotelDto updateHotel(Long id, HotelRequest req, Long ownerId) {
        Hotel hotel = findHotel(id);
        verifyOwner(hotel, ownerId);
        hotel.setName(req.name().trim());
        hotel.setCity(req.city().trim());
        hotel.setRegion(req.region().trim());
        hotel.setAddress(req.address().trim());
        hotel.setDescription(req.description());
        hotel.setStars(req.stars());
        hotel.setPricePerNight(req.pricePerNight());
        hotel.setTotalRooms(req.totalRooms());
        int available = req.availableRooms() != null ? req.availableRooms() : hotel.getAvailableRooms();
        hotel.setAvailableRooms(Math.min(Math.max(0, available), req.totalRooms()));
        hotel.setImageUrl(req.imageUrl());
        hotel.setAmenities(req.amenities());
        return HotelDto.from(hotelRepository.save(hotel));
    }

    @Transactional
    public void deleteHotel(Long id, Long ownerId) {
        Hotel hotel = findHotel(id);
        verifyOwner(hotel, ownerId);
        List<Offer> offers = offerRepository.findByHotelIdOrderByCreatedAtDesc(id);
        offerRepository.deleteAll(offers);
        hotelRepository.delete(hotel);
    }

    public AvailabilityResponse checkAvailability(Long hotelId, int rooms) {
        Hotel hotel = findHotel(hotelId);
        int requested = Math.max(1, rooms);
        boolean available = hotel.getAvailableRooms() >= requested;
        return new AvailabilityResponse(
                available,
                hotel.getAvailableRooms(),
                hotel.getPricePerNight(),
                hotel.getName(),
                hotel.getCity()
        );
    }

    @Transactional
    public AvailabilityResponse reserveRooms(Long hotelId, int rooms) {
        Hotel hotel = findHotel(hotelId);
        int requested = Math.max(1, rooms);
        if (hotel.getAvailableRooms() < requested) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Nombre de chambres insuffisant (" + hotel.getAvailableRooms() + " disponibles).");
        }
        hotel.setAvailableRooms(hotel.getAvailableRooms() - requested);
        hotelRepository.save(hotel);
        return new AvailabilityResponse(true, hotel.getAvailableRooms(),
                hotel.getPricePerNight(), hotel.getName(), hotel.getCity());
    }

    @Transactional
    public AvailabilityResponse releaseRooms(Long hotelId, int rooms) {
        Hotel hotel = findHotel(hotelId);
        int released = Math.max(1, rooms);
        hotel.setAvailableRooms(Math.min(hotel.getTotalRooms(), hotel.getAvailableRooms() + released));
        hotelRepository.save(hotel);
        return new AvailabilityResponse(true, hotel.getAvailableRooms(),
                hotel.getPricePerNight(), hotel.getName(), hotel.getCity());
    }

    public HotelierStatsResponse getOwnerStats(Long ownerId) {
        List<Hotel> hotels = hotelRepository.findByOwnerIdOrderByCreatedAtDesc(ownerId);
        List<Offer> offers = offerRepository.findByHotelOwnerIdOrderByCreatedAtDesc(ownerId);
        long activeOffers = offers.stream().filter(o -> o.getStatus() == OfferStatus.ACTIVE).count();
        long expiredOffers = offers.stream().filter(o -> o.getStatus() == OfferStatus.EXPIRED).count();
        long totalViews = offers.stream().mapToLong(Offer::getViewsCount).sum();
        long totalBookings = offers.stream().mapToLong(Offer::getBookingsCount).sum();
        double conv = totalViews > 0 ? Math.round((totalBookings * 10000.0) / totalViews) / 100.0 : 0.0;

        return new HotelierStatsResponse(
                hotels.size(),
                offers.size(),
                activeOffers,
                expiredOffers,
                totalViews,
                totalBookings,
                conv,
                offers.stream().map(OfferDto::from).toList()
        );
    }

    public Hotel findHotel(Long id) {
        return hotelRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Hôtel introuvable."));
    }

    public void verifyOwner(Hotel hotel, Long ownerId) {
        if (!hotel.getOwnerId().equals(ownerId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Vous n'êtes pas le gérant de cet hôtel.");
        }
    }
}
