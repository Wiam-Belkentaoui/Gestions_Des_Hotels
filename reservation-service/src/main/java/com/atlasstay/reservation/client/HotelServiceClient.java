package com.atlasstay.reservation.client;

import com.atlasstay.reservation.dto.AvailabilityResponse;
import com.atlasstay.reservation.dto.OfferSummaryResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;

@Component
public class HotelServiceClient {

    private final RestClient restClient;

    public HotelServiceClient(
            RestClient.Builder builder,
            @Value("${app.services.hotel-url}") String hotelServiceUrl) {
        this.restClient = builder.baseUrl(hotelServiceUrl).build();
    }

    public AvailabilityResponse checkAvailability(Long hotelId, LocalDate checkIn, LocalDate checkOut, int rooms) {
        try {
            AvailabilityResponse resp = restClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/api/hotels/{id}/availability")
                            .queryParam("checkIn", checkIn.toString())
                            .queryParam("checkOut", checkOut.toString())
                            .queryParam("rooms", rooms)
                            .build(hotelId))
                    .retrieve()
                    .body(AvailabilityResponse.class);
            if (resp == null) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Réponse invalide du service hôtel.");
            }
            return resp;
        } catch (ResponseStatusException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Impossible de vérifier la disponibilité auprès du service hôtel.");
        }
    }

    public OfferSummaryResponse getOffer(Long offerId) {
        try {
            return restClient.get()
                    .uri("/api/offers/{id}", offerId)
                    .retrieve()
                    .body(OfferSummaryResponse.class);
        } catch (Exception ex) {
            return null;
        }
    }

    public void reserveRooms(Long hotelId, int rooms) {
        try {
            restClient.post()
                    .uri(uriBuilder -> uriBuilder
                            .path("/api/hotels/{id}/rooms/reserve")
                            .queryParam("rooms", rooms)
                            .build(hotelId))
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception ex) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Impossible de bloquer les chambres dans le service hôtel.");
        }
    }

    public void releaseRooms(Long hotelId, int rooms) {
        try {
            restClient.post()
                    .uri(uriBuilder -> uriBuilder
                            .path("/api/hotels/{id}/rooms/release")
                            .queryParam("rooms", rooms)
                            .build(hotelId))
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception ignored) {
            // Logged by caller/AOP if needed; do not fail cancellation if hotel-service is temporarily down.
        }
    }
}
