package com.atlasstay.client.service;

import com.atlasstay.client.config.RabbitMQConfig;
import com.atlasstay.client.entity.NotificationType;
import com.atlasstay.client.event.OfferPublishedEvent;
import com.atlasstay.client.event.ReservationEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;

@Service
public class EventListenerService {

    private static final Logger log = LoggerFactory.getLogger(EventListenerService.class);

    private final NotificationService notificationService;
    private final RestClient restClient;

    public EventListenerService(
            NotificationService notificationService,
            RestClient.Builder restClientBuilder,
            @Value("${app.services.reservation-url}") String reservationUrl) {
        this.notificationService = notificationService;
        this.restClient = restClientBuilder.baseUrl(reservationUrl).build();
    }

    @RabbitListener(queues = RabbitMQConfig.OFFER_PUBLISHED_QUEUE)
    public void handleOfferPublished(OfferPublishedEvent event) {
        log.info("Received OfferPublishedEvent for hotel {} (offer {})", event.hotelName(), event.offerId());
        try {
            List<Long> clientIds = restClient.get()
                    .uri("/api/reservations/hotel/{hotelId}/clients", event.hotelId())
                    .retrieve()
                    .body(new ParameterizedTypeReference<>() {});

            if (clientIds == null || clientIds.isEmpty()) {
                log.info("No previous clients found for hotel {}", event.hotelId());
                return;
            }

            String title = "Nouvelle offre chez " + event.hotelName();
            String message = String.format("%s à %s : %.0f MAD/nuit (valable jusqu'au %s).",
                    event.title(), event.city(), event.discountedPrice(), event.expirationDate());

            for (Long clientId : clientIds) {
                notificationService.createNotification(clientId, title, message, NotificationType.NEW_OFFER, event.offerId());
            }
            log.info("Sent NEW_OFFER notifications to {} clients for hotel {}", clientIds.size(), event.hotelId());
        } catch (Exception ex) {
            log.error("Failed to dispatch NEW_OFFER notifications for hotel {}: {}", event.hotelId(), ex.getMessage());
        }
    }

    @RabbitListener(queues = RabbitMQConfig.RESERVATION_EVENTS_QUEUE)
    public void handleReservationEvent(ReservationEvent event) {
        log.info("Received ReservationEvent {} with status {} for client {}",
                event.reservationId(), event.status(), event.clientId());

        NotificationType type;
        String title;
        String message;

        switch (event.status()) {
            case "CONFIRMED" -> {
                type = NotificationType.RESERVATION_CONFIRMED;
                title = "Réservation confirmée - " + event.hotelName();
                message = String.format("Votre séjour du %s au %s est confirmé (Total : %.0f MAD).",
                        event.checkInDate(), event.checkOutDate(), event.totalPrice());
            }
            case "MODIFIED" -> {
                type = NotificationType.RESERVATION_UPDATED;
                title = "Réservation modifiée - " + event.hotelName();
                message = String.format("Votre réservation #%d a été mise à jour (%s au %s, %.0f MAD).",
                        event.reservationId(), event.checkInDate(), event.checkOutDate(), event.totalPrice());
            }
            case "CANCELLED" -> {
                type = NotificationType.RESERVATION_CANCELLED;
                title = "Réservation annulée - " + event.hotelName();
                message = String.format("Votre réservation #%d pour %s a bien été annulée.",
                        event.reservationId(), event.hotelName());
            }
            default -> {
                return;
            }
        }

        notificationService.createNotification(event.clientId(), title, message, type, event.reservationId());
    }
}
