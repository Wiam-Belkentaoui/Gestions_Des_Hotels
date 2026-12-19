package com.atlasstay.hotel.service;

import com.atlasstay.hotel.config.RabbitMQConfig;
import com.atlasstay.hotel.event.ReservationEvent;
import com.atlasstay.hotel.repository.OfferRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReservationEventListener {

    private static final Logger log = LoggerFactory.getLogger(ReservationEventListener.class);
    private final OfferRepository offerRepository;

    public ReservationEventListener(OfferRepository offerRepository) {
        this.offerRepository = offerRepository;
    }

    @RabbitListener(queues = RabbitMQConfig.HOTEL_RESERVATION_QUEUE)
    @Transactional
    public void handleReservationEvent(ReservationEvent event) {
        if (event.offerId() == null) {
            return;
        }
        offerRepository.findById(event.offerId()).ifPresent(offer -> {
            if ("CONFIRMED".equals(event.status())) {
                offer.setBookingsCount(offer.getBookingsCount() + 1);
                offerRepository.save(offer);
                log.info("Incremented bookingsCount for offerId={} -> {}", offer.getId(), offer.getBookingsCount());
            } else if ("CANCELLED".equals(event.status()) && offer.getBookingsCount() > 0) {
                offer.setBookingsCount(offer.getBookingsCount() - 1);
                offerRepository.save(offer);
                log.info("Decremented bookingsCount for offerId={} -> {}", offer.getId(), offer.getBookingsCount());
            }
        });
    }
}
