package com.atlasstay.hotel.service;

import com.atlasstay.hotel.config.RabbitMQConfig;
import com.atlasstay.hotel.event.OfferPublishedEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Service;

@Service
public class OfferEventPublisher {

    private static final Logger log = LoggerFactory.getLogger(OfferEventPublisher.class);
    private final RabbitTemplate rabbitTemplate;

    public OfferEventPublisher(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void publishOfferCreated(OfferPublishedEvent event) {
        try {
            rabbitTemplate.convertAndSend(RabbitMQConfig.EXCHANGE, RabbitMQConfig.OFFER_PUBLISHED_KEY, event);
            log.info("Published OfferPublishedEvent for offerId={} hotelId={}", event.offerId(), event.hotelId());
        } catch (Exception ex) {
            log.warn("Could not publish OfferPublishedEvent to RabbitMQ (broker unavailable?): {}", ex.getMessage());
        }
    }
}
