package com.example.collaboration.message.dto;

import java.time.Instant;

public record ProjectMessageAttachmentUrlResponse(
        String url,
        Instant expiresAt
) {
}
