package com.example.collaboration.document.dto;

import com.example.collaboration.document.ProjectDocument;
import java.time.Instant;

public record ProjectDocumentResponse(
        Long id,
        Long projectId,
        Long authorUserId,
        String authorNickname,
        Long parentId,
        String type,
        Long taskId,
        String taskTitle,
        String title,
        String content,
        boolean pinned,
        int sortOrder,
        Instant createdAt,
        Instant updatedAt
) {
    public static ProjectDocumentResponse from(ProjectDocument document) {
        return new ProjectDocumentResponse(
                document.getId(),
                document.getProject().getId(),
                document.getAuthor().getId(),
                document.getAuthor().getNickname(),
                document.getParent() == null ? null : document.getParent().getId(),
                document.getType().name(),
                document.getTask() == null ? null : document.getTask().getId(),
                document.getTask() == null ? null : document.getTask().getTitle(),
                document.getTitle(),
                document.getContent(),
                document.isPinned(),
                document.getSortOrder(),
                document.getCreatedAt(),
                document.getUpdatedAt()
        );
    }
}
