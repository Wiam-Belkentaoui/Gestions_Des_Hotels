package com.atlasstay.reservation.service;

import com.atlasstay.reservation.config.RabbitMQConfig;
import com.atlasstay.reservation.event.ReservationEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Service;

@Service
public class ReservationEventPublisher {

    private static final Logger log = LoggerFactory.getLogger(ReservationEventPublisher.class);
    private final RabbitTemplate rabbitTemplate;

    public ReservationEventPublisher(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void publish(String routingKey, ReservationEvent event) {
        try {
            rabbitTemplate.convertAndSend(RabbitMQConfig.EXCHANGE, routingKey, event);
            log.info("Published {} for reservationId={}", routingKey, event.reservationId());
        } catch (Exception ex) {
            log.warn("Could not publish {} to RabbitMQ: {}", routingKey, ex.getMessage());
        }
    }
}
