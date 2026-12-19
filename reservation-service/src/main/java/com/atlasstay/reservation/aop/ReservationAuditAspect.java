package com.atlasstay.reservation.aop;

import com.atlasstay.reservation.dto.ReservationDto;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.Aspect;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@Aspect
@Component
public class ReservationAuditAspect {

    private static final Logger log = LoggerFactory.getLogger(ReservationAuditAspect.class);

    @AfterReturning(
            pointcut = "execution(* com.atlasstay.reservation.service.ReservationService.createReservation(..)) "
                    + "|| execution(* com.atlasstay.reservation.service.ReservationService.updateReservation(..)) "
                    + "|| execution(* com.atlasstay.reservation.service.ReservationService.cancelReservation(..))",
            returning = "dto"
    )
    public void auditReservationChange(ReservationDto dto) {
        if (dto == null) {
            return;
        }
        log.info("[AOP-Audit] Reservation #{} -> status={} hotel='{}' clientId={} total={} MAD",
                dto.id(), dto.status(), dto.hotelName(), dto.clientId(), dto.totalPrice());
    }
}
