package com.atlasstay.client;

import com.atlasstay.client.dto.*;
import com.atlasstay.client.entity.NotificationType;
import com.atlasstay.client.entity.Role;
import com.atlasstay.client.service.AuthService;
import com.atlasstay.client.service.ClientService;
import com.atlasstay.client.service.NotificationService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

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
    void registerVerifyEmailLoginResetPasswordAndNotifyFlow() {
        RegisterRequest reg = new RegisterRequest(
                "amina@example.ma", "Secret123!", "Amina", "Chraibi", "+212 600-112233", "Fès", Role.CLIENT);
        RegisterResponse registered = authService.register(reg);
        assertFalse(registered.emailVerified());
        assertNotNull(registered.devVerificationCode());
        assertEquals(6, registered.devVerificationCode().length());

        // Login before verification must fail with 403
        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> authService.login(new LoginRequest("amina@example.ma", "Secret123!")));
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());

        // Verify email -> returns JWT token
        AuthResponse verified = authService.verifyEmail(
                new VerifyEmailRequest("amina@example.ma", registered.devVerificationCode()));
        assertNotNull(verified.token());
        assertTrue(verified.user().emailVerified());

        // Login now succeeds
        AuthResponse loggedIn = authService.login(new LoginRequest("amina@example.ma", "Secret123!"));
        assertNotNull(loggedIn.token());

        // Forgot & reset password
        RegisterResponse forgot = authService.forgotPassword(new EmailRequest("amina@example.ma"));
        assertNotNull(forgot.devVerificationCode());
        authService.resetPassword(new ResetPasswordRequest("amina@example.ma", forgot.devVerificationCode(), "NewPass123!"));
        AuthResponse relogged = authService.login(new LoginRequest("amina@example.ma", "NewPass123!"));
        assertNotNull(relogged.token());

        var updated = clientService.updateProfile(
                verified.user().id(),
                new UpdateProfileRequest("Amina", "Chraibi", "+212 600-999999", "Tanger"));
        assertEquals("Tanger", updated.city());

        notificationService.createNotification(
                verified.user().id(),
                "Nouvelle offre",
                "Promo Riad Fès",
                NotificationType.NEW_OFFER,
                10L);
        assertEquals(1, notificationService.getUnreadCount(verified.user().id()));
        notificationService.markAllAsRead(verified.user().id());
        assertEquals(0, notificationService.getUnreadCount(verified.user().id()));
    }
}
