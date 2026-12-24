package com.atlasstay.client.dto;

public record RegisterResponse(
        String message,
        String email,
        boolean emailVerified,
        String devVerificationCode
) {}
