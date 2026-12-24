package com.atlasstay.client.dto;

import com.atlasstay.client.entity.Role;
import com.atlasstay.client.entity.User;
import java.time.LocalDateTime;

public record UserDto(
        Long id,
        String email,
        String firstName,
        String lastName,
        String phone,
        String city,
        Role role,
        boolean emailVerified,
        LocalDateTime createdAt
) {
    public static UserDto from(User u) {
        return new UserDto(u.getId(), u.getEmail(), u.getFirstName(), u.getLastName(),
                u.getPhone(), u.getCity(), u.getRole(), u.isEmailVerified(), u.getCreatedAt());
    }
}
