package com.atlasstay.client.service;

import com.atlasstay.client.dto.UpdateProfileRequest;
import com.atlasstay.client.dto.UserDto;
import com.atlasstay.client.entity.User;
import com.atlasstay.client.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.util.Collections;
import java.util.List;
import java.util.Map;

@Service
public class ClientService {

    private final UserRepository userRepository;
    private final RestClient restClient;

    public ClientService(
            UserRepository userRepository,
            RestClient.Builder restClientBuilder,
            @Value("${app.services.reservation-url}") String reservationUrl) {
        this.userRepository = userRepository;
        this.restClient = restClientBuilder.baseUrl(reservationUrl).build();
    }

    public UserDto getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable."));
        return UserDto.from(user);
    }

    public UserDto updateProfile(Long userId, UpdateProfileRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable."));
        user.setFirstName(req.firstName().trim());
        user.setLastName(req.lastName().trim());
        user.setPhone(req.phone());
        user.setCity(req.city());
        return UserDto.from(userRepository.save(user));
    }

    public List<Map<String, Object>> getUserReservations(Long userId, String authHeader) {
        try {
            List<Map<String, Object>> reservations = restClient.get()
                    .uri("/api/reservations/client/{clientId}", userId)
                    .header("Authorization", authHeader != null ? authHeader : "")
                    .retrieve()
                    .body(new ParameterizedTypeReference<>() {});
            return reservations != null ? reservations : Collections.emptyList();
        } catch (Exception ex) {
            return Collections.emptyList();
        }
    }
}
