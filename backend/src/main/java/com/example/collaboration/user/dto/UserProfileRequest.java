package com.example.collaboration.user.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UserProfileRequest(
        @NotBlank @Size(max = 30) String nickname,
        @Size(max = 60) String displayName,
        @Size(max = 500) String avatarUrl
) {
}
