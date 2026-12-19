package com.atlasstay.client;

import com.atlasstay.client.dto.AuthResponse;
import com.atlasstay.client.dto.LoginRequest;
import com.atlasstay.client.dto.RegisterRequest;
import com.atlasstay.client.dto.UpdateProfileRequest;
import com.atlasstay.client.entity.NotificationType;
import com.atlasstay.client.entity.Role;
import com.atlasstay.client.service.AuthService;
import com.atlasstay.client.service.ClientService;
import com.atlasstay.client.service.NotificationService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class ClientServiceApplicationTests {

    @Autowired
    private AuthService authService;

    @Autowired
    private ClientService clientService;

    @Autowired
    private NotificationService notificationService;

    @Test
    void registerLoginUpdateProfileAndNotifyFlow() {
        RegisterRequest reg = new RegisterRequest(
                "amina@example.ma", "Secret123!", "Amina", "Chraibi", "+212 600-112233", "Fès", Role.CLIENT);
        AuthResponse registered = authService.register(reg);
        assertNotNull(registered.token());
        assertEquals("amina@example.ma", registered.user().email());
        assertEquals(Role.CLIENT, registered.user().role());

        AuthResponse loggedIn = authService.login(new LoginRequest("amina@example.ma", "Secret123!"));
        assertNotNull(loggedIn.token());

        var updated = clientService.updateProfile(
                registered.user().id(),
                new UpdateProfileRequest("Amina", "Chraibi", "+212 600-999999", "Tanger"));
        assertEquals("Tanger", updated.city());

        notificationService.createNotification(
                registered.user().id(),
                "Nouvelle offre",
                "Promo Riad Fès",
                NotificationType.NEW_OFFER,
                10L);
        assertEquals(1, notificationService.getUnreadCount(registered.user().id()));
        notificationService.markAllAsRead(registered.user().id());
        assertEquals(0, notificationService.getUnreadCount(registered.user().id()));
    }
}
