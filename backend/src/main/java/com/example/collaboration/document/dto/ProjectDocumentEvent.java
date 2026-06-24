package com.example.collaboration.document.dto;

import com.example.collaboration.document.ProjectDocumentEventType;
import java.time.Instant;

public record ProjectDocumentEvent(
        ProjectDocumentEventType type,
        Long projectId,
        ProjectDocumentResponse document,
        Long documentId,
        Long actorUserId,
        Instant occurredAt
) {
}
