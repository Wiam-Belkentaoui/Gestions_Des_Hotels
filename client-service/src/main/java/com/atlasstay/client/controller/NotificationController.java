package com.atlasstay.client.controller;

import com.atlasstay.client.dto.NotificationDto;
import com.atlasstay.client.event.OfferPublishedEvent;
import com.atlasstay.client.event.ReservationEvent;
import com.atlasstay.client.security.UserPrincipal;
import com.atlasstay.client.service.EventListenerService;
import com.atlasstay.client.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;
    private final EventListenerService eventListenerService;

    public NotificationController(NotificationService notificationService,
                                  EventListenerService eventListenerService) {
        this.notificationService = notificationService;
        this.eventListenerService = eventListenerService;
    }

    @GetMapping("/me")
    public ResponseEntity<List<NotificationDto>> getMyNotifications(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(notificationService.getUserNotifications(principal.userId()));
    }

    @GetMapping("/me/unread-count")
    public ResponseEntity<Map<String, Long>> getUnreadCount(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(Map.of("count", notificationService.getUnreadCount(principal.userId())));
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<NotificationDto> markAsRead(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(notificationService.markAsRead(id, principal.userId()));
    }

    @PutMapping("/me/read-all")
    public ResponseEntity<Void> markAllAsRead(@AuthenticationPrincipal UserPrincipal principal) {
        notificationService.markAllAsRead(principal.userId());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/internal/offer-published")
    public ResponseEntity<Void> handleOfferPublishedFallback(@RequestBody OfferPublishedEvent event) {
        eventListenerService.handleOfferPublished(event);
        return ResponseEntity.accepted().build();
    }

    @PostMapping("/internal/reservation-event")
    public ResponseEntity<Void> handleReservationFallback(@RequestBody ReservationEvent event) {
        eventListenerService.handleReservationEvent(event);
        return ResponseEntity.accepted().build();
    }
}
