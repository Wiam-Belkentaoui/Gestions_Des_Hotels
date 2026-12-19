package com.atlasstay.client.security;

public record UserPrincipal(Long userId, String email, String role) {}
