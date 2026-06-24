package com.example.collaboration.auth.dto;

public record AuthResponse(
        String accessToken,
        UserResponse user
) {
}
