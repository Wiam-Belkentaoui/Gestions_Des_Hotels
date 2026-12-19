package com.atlasstay.hotel.security;

public record UserPrincipal(Long userId, String email, String role) {}
