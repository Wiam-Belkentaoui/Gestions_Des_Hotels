package com.atlasstay.reservation.service;

import com.atlasstay.reservation.client.HotelServiceClient;
import com.atlasstay.reservation.dto.*;
import com.atlasstay.reservation.entity.Reservation;
import com.atlasstay.reservation.entity.ReservationStatus;
import com.atlasstay.reservation.event.ReservationEvent;
import com.atlasstay.reservation.repository.ReservationRepository;
import com.atlasstay.reservation.security.UserPrincipal;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final HotelServiceClient hotelServiceClient;
    private final ReservationEventPublisher eventPublisher;

    public ReservationService(
            ReservationRepository reservationRepository,
            HotelServiceClient hotelServiceClient,
            ReservationEventPublisher eventPublisher) {
        this.reservationRepository = reservationRepository;
        this.hotelServiceClient = hotelServiceClient;
        this.eventPublisher = eventPublisher;
    }

    @Transactional
    public ReservationDto createReservation(CreateReservationRequest req, UserPrincipal user) {
        validateDates(req.checkInDate(), req.checkOutDate());

        AvailabilityResponse availability = hotelServiceClient.checkAvailability(
                req.hotelId(), req.checkInDate(), req.checkOutDate(), req.rooms());

        if (!availability.available()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Aucune chambre disponible pour cette sélection (" + availability.availableRooms() + " restantes).");
        }

        BigDecimal nightlyPrice = availability.pricePerNight();
        Long appliedOfferId = null;

        if (req.offerId() != null) {
            OfferSummaryResponse offer = hotelServiceClient.getOffer(req.offerId());
            if (offer != null && "ACTIVE".equals(offer.status()) && req.hotelId().equals(offer.hotelId())) {
                nightlyPrice = offer.discountedPrice();
                appliedOfferId = offer.id();
            }
        }

        long nights = ChronoUnit.DAYS.between(req.checkInDate(), req.checkOutDate());
        BigDecimal totalPrice = nightlyPrice
                .multiply(BigDecimal.valueOf(nights))
                .multiply(BigDecimal.valueOf(req.rooms()));

        hotelServiceClient.reserveRooms(req.hotelId(), req.rooms());

        Reservation reservation = new Reservation();
        reservation.setClientId(user.userId());
        reservation.setClientEmail(user.email());
        reservation.setHotelId(req.hotelId());
        reservation.setHotelName(availability.hotelName());
        reservation.setHotelCity(availability.city());
        reservation.setOfferId(appliedOfferId);
        reservation.setCheckInDate(req.checkInDate());
        reservation.setCheckOutDate(req.checkOutDate());
        reservation.setGuests(req.guests());
        reservation.setRooms(req.rooms());
        reservation.setUnitPricePerNight(nightlyPrice);
        reservation.setTotalPrice(totalPrice);
        reservation.setStatus(ReservationStatus.CONFIRMED);
        reservation.setSpecialRequests(req.specialRequests());

        Reservation saved = reservationRepository.save(reservation);
        publishEvent("reservation.created", saved);
        return ReservationDto.from(saved);
    }

    @Transactional
    public ReservationDto updateReservation(Long id, UpdateReservationRequest req, UserPrincipal user) {
        validateDates(req.checkInDate(), req.checkOutDate());

        Reservation reservation = findReservation(id);
        verifyOwnership(reservation, user);

        if (reservation.getStatus() == ReservationStatus.CANCELLED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Impossible de modifier une réservation annulée.");
        }

        long nights = ChronoUnit.DAYS.between(req.checkInDate(), req.checkOutDate());
        BigDecimal totalPrice = reservation.getUnitPricePerNight()
                .multiply(BigDecimal.valueOf(nights))
                .multiply(BigDecimal.valueOf(reservation.getRooms()));

        reservation.setCheckInDate(req.checkInDate());
        reservation.setCheckOutDate(req.checkOutDate());
        reservation.setGuests(req.guests());
        reservation.setSpecialRequests(req.specialRequests());
        reservation.setTotalPrice(totalPrice);
        reservation.setStatus(ReservationStatus.MODIFIED);

        Reservation saved = reservationRepository.save(reservation);
        publishEvent("reservation.updated", saved);
        return ReservationDto.from(saved);
    }

    @Transactional
    public ReservationDto cancelReservation(Long id, UserPrincipal user) {
        Reservation reservation = findReservation(id);
        verifyOwnership(reservation, user);

        if (reservation.getStatus() == ReservationStatus.CANCELLED) {
            return ReservationDto.from(reservation);
        }

        reservation.setStatus(ReservationStatus.CANCELLED);
        Reservation saved = reservationRepository.save(reservation);

        hotelServiceClient.releaseRooms(saved.getHotelId(), saved.getRooms());
        publishEvent("reservation.cancelled", saved);
        return ReservationDto.from(saved);
    }

    public List<ReservationDto> getMyReservations(Long clientId) {
        return reservationRepository.findByClientIdOrderByCreatedAtDesc(clientId)
                .stream()
                .map(ReservationDto::from)
                .toList();
    }

    public List<ReservationDto> getReservationsByHotel(Long hotelId) {
        return reservationRepository.findByHotelIdOrderByCreatedAtDesc(hotelId)
                .stream()
                .map(ReservationDto::from)
                .toList();
    }

    public List<Long> getClientIdsByHotel(Long hotelId) {
        return reservationRepository.findDistinctClientIdsByHotelId(hotelId);
    }

    private void validateDates(LocalDate checkIn, LocalDate checkOut) {
        if (checkIn == null || checkOut == null || !checkOut.isAfter(checkIn)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "La date de départ doit être postérieure à la date d'arrivée.");
        }
    }

    private Reservation findReservation(Long id) {
        return reservationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Réservation introuvable."));
    }

    private void verifyOwnership(Reservation reservation, UserPrincipal user) {
        boolean isOwner = reservation.getClientId().equals(user.userId());
        boolean isAdmin = "ADMIN".equals(user.role());
        if (!isOwner && !isAdmin) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Accès refusé à cette réservation.");
        }
    }

    private void publishEvent(String routingKey, Reservation r) {
        eventPublisher.publish(routingKey, new ReservationEvent(
                r.getId(), r.getClientId(), r.getHotelId(), r.getHotelName(),
                r.getOfferId(), r.getStatus().name(), r.getCheckInDate(),
                r.getCheckOutDate(), r.getTotalPrice()
        ));
    }
}
