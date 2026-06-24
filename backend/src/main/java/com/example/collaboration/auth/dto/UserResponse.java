package com.example.collaboration.auth.dto;

import com.example.collaboration.user.User;
import java.time.Instant;

public record UserResponse(
        Long id,
        String email,
        String nickname,
        String displayName,
        String avatarUrl,
        Instant createdAt
) {
    public static UserResponse from(User user) {
        return new UserResponse(
                user.getId(),
                user.getEmail(),
                user.getNickname(),
                user.getDisplayName(),
                user.getAvatarUrl(),
                user.getCreatedAt()
        );
    }
}
