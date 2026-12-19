package com.atlasstay.hotel.aop;

import com.atlasstay.hotel.dto.OfferDto;
import com.atlasstay.hotel.entity.OfferStatus;
import com.atlasstay.hotel.event.OfferPublishedEvent;
import com.atlasstay.hotel.service.OfferEventPublisher;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.Aspect;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@Aspect
@Component
public class OfferNotificationAspect {

    private static final Logger log = LoggerFactory.getLogger(OfferNotificationAspect.class);
    private final OfferEventPublisher eventPublisher;

    public OfferNotificationAspect(OfferEventPublisher eventPublisher) {
        this.eventPublisher = eventPublisher;
    }

    @AfterReturning(
            pointcut = "execution(* com.atlasstay.hotel.service.OfferService.createOffer(..))",
            returning = "createdOffer"
    )
    public void afterOfferPublished(OfferDto createdOffer) {
        if (createdOffer == null || createdOffer.status() != OfferStatus.ACTIVE) {
            return;
        }
        log.info("[AOP-Notification] Audit trail: nouvelle offre publiée '{}' (id={}) pour l'hôtel '{}'",
                createdOffer.title(), createdOffer.id(), createdOffer.hotelName());
        OfferPublishedEvent event = new OfferPublishedEvent(
                createdOffer.id(),
                createdOffer.hotelId(),
                createdOffer.hotelName(),
                createdOffer.hotelCity(),
                createdOffer.title(),
                createdOffer.discountedPrice(),
                createdOffer.expirationDate()
        );
        eventPublisher.publishOfferCreated(event);
    }
}
