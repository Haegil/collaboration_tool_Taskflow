package com.example.collaboration.message.dto;

import java.time.Instant;

public record ProjectMessageImageUploadResponse(
        String objectKey,
        String uploadUrl,
        String contentType,
        Instant expiresAt
) {
}
