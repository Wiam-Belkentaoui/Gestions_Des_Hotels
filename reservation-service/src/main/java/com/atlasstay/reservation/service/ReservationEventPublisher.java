package com.atlasstay.reservation.service;

import com.atlasstay.reservation.config.RabbitMQConfig;
import com.atlasstay.reservation.event.ReservationEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class ReservationEventPublisher {

    private static final Logger log = LoggerFactory.getLogger(ReservationEventPublisher.class);
    private final RabbitTemplate rabbitTemplate;
    private final RestClient restClient;

    public ReservationEventPublisher(
            RabbitTemplate rabbitTemplate,
            RestClient.Builder restClientBuilder,
            @Value("${app.services.client-url:http://localhost:8081}") String clientServiceUrl) {
        this.rabbitTemplate = rabbitTemplate;
        this.restClient = restClientBuilder.baseUrl(clientServiceUrl).build();
    }

    public void publish(String routingKey, ReservationEvent event) {
        try {
            rabbitTemplate.convertAndSend(RabbitMQConfig.EXCHANGE, routingKey, event);
            log.info("Published {} via RabbitMQ for reservationId={}", routingKey, event.reservationId());
        } catch (Exception ex) {
            log.warn("RabbitMQ unavailable ({}), sending {} via REST fallback to client-service", ex.getMessage(), routingKey);
            try {
                restClient.post()
                        .uri("/api/notifications/internal/reservation-event")
                        .body(event)
                        .retrieve()
                        .toBodilessEntity();
            } catch (Exception restEx) {
                log.error("REST fallback to client-service failed for reservationId={}: {}", event.reservationId(), restEx.getMessage());
            }
        }
    }
}
