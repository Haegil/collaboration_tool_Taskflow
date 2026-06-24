package com.example.collaboration.message.dto;

import com.example.collaboration.message.ProjectMessageEventType;
import java.time.Instant;

public record ProjectMessageEvent(
        ProjectMessageEventType type,
        Long projectId,
        ProjectMessageResponse message,
        Long messageId,
        Long actorUserId,
        Long recipientUserId,
        Instant occurredAt
) {
}
