package com.atlasstay.client.controller;

import com.atlasstay.client.dto.UpdateProfileRequest;
import com.atlasstay.client.dto.UserDto;
import com.atlasstay.client.security.UserPrincipal;
import com.atlasstay.client.service.ClientService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/clients")
public class ClientController {

    private final ClientService clientService;

    public ClientController(ClientService clientService) {
        this.clientService = clientService;
    }

    @GetMapping("/me")
    public ResponseEntity<UserDto> getProfile(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(clientService.getUserById(principal.userId()));
    }

    @PutMapping("/me")
    public ResponseEntity<UserDto> updateProfile(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody UpdateProfileRequest request) {
        return ResponseEntity.ok(clientService.updateProfile(principal.userId(), request));
    }

    @GetMapping("/me/reservations")
    public ResponseEntity<List<Map<String, Object>>> getMyReservations(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        return ResponseEntity.ok(clientService.getUserReservations(principal.userId(), authHeader));
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserDto> getById(@PathVariable Long id) {
        return ResponseEntity.ok(clientService.getUserById(id));
    }
}
