package com.atlasstay.reservation.security;

public record UserPrincipal(Long userId, String email, String role) {}
