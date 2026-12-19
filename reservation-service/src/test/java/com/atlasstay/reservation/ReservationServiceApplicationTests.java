package com.atlasstay.reservation;

import com.atlasstay.reservation.client.HotelServiceClient;
import com.atlasstay.reservation.dto.AvailabilityResponse;
import com.atlasstay.reservation.dto.CreateReservationRequest;
import com.atlasstay.reservation.dto.UpdateReservationRequest;
import com.atlasstay.reservation.entity.ReservationStatus;
import com.atlasstay.reservation.security.UserPrincipal;
import com.atlasstay.reservation.service.ReservationEventPublisher;
import com.atlasstay.reservation.service.ReservationService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class ReservationServiceApplicationTests {

    @MockBean
    private HotelServiceClient hotelServiceClient;

    @MockBean
    private ReservationEventPublisher eventPublisher;

    @Autowired
    private ReservationService reservationService;

    @Test
    void createModifyAndCancelReservationLifecycle() {
        UserPrincipal client = new UserPrincipal(1L, "client@atlasstay.ma", "CLIENT");
        LocalDate checkIn = LocalDate.now().plusDays(10);
        LocalDate checkOut = LocalDate.now().plusDays(13);

        when(hotelServiceClient.checkAvailability(eq(1L), eq(checkIn), eq(checkOut), eq(1)))
                .thenReturn(new AvailabilityResponse(true, 5, new BigDecimal("1000.00"), "Atlas Royal", "Marrakech"));

        var created = reservationService.createReservation(
                new CreateReservationRequest(1L, null, checkIn, checkOut, 2, 1, "Vue jardin"),
                client);

        assertEquals(ReservationStatus.CONFIRMED, created.status());
        assertEquals(0, new BigDecimal("3000.00").compareTo(created.totalPrice()));
        verify(hotelServiceClient).reserveRooms(1L, 1);

        var updated = reservationService.updateReservation(
                created.id(),
                new UpdateReservationRequest(checkIn, checkOut.plusDays(1), 3, "Lit bébé"),
                client);
        assertEquals(ReservationStatus.MODIFIED, updated.status());
        assertEquals(0, new BigDecimal("4000.00").compareTo(updated.totalPrice()));

        var cancelled = reservationService.cancelReservation(created.id(), client);
        assertEquals(ReservationStatus.CANCELLED, cancelled.status());
        verify(hotelServiceClient).releaseRooms(1L, 1);

        assertEquals(1, reservationService.getClientIdsByHotel(1L).size());
    }
}
