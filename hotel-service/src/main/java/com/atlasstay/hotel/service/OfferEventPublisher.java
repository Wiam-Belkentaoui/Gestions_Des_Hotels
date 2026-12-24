package com.atlasstay.hotel.service;

import com.atlasstay.hotel.config.RabbitMQConfig;
import com.atlasstay.hotel.event.OfferPublishedEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class OfferEventPublisher {

    private static final Logger log = LoggerFactory.getLogger(OfferEventPublisher.class);
    private final RabbitTemplate rabbitTemplate;
    private final RestClient restClient;

    public OfferEventPublisher(
            RabbitTemplate rabbitTemplate,
            RestClient.Builder restClientBuilder,
            @Value("${app.services.client-url:http://localhost:8081}") String clientServiceUrl) {
        this.rabbitTemplate = rabbitTemplate;
        this.restClient = restClientBuilder.baseUrl(clientServiceUrl).build();
    }

    public void publishOfferCreated(OfferPublishedEvent event) {
        try {
            rabbitTemplate.convertAndSend(RabbitMQConfig.EXCHANGE, RabbitMQConfig.OFFER_PUBLISHED_KEY, event);
            log.info("Published OfferPublishedEvent via RabbitMQ for offerId={} hotelId={}", event.offerId(), event.hotelId());
        } catch (Exception ex) {
            log.warn("RabbitMQ unavailable ({}), sending OfferPublishedEvent via REST fallback to client-service", ex.getMessage());
            try {
                restClient.post()
                        .uri("/api/notifications/internal/offer-published")
                        .body(event)
                        .retrieve()
                        .toBodilessEntity();
            } catch (Exception restEx) {
                log.error("REST fallback to client-service failed for offerId={}: {}", event.offerId(), restEx.getMessage());
            }
        }
    }
}
