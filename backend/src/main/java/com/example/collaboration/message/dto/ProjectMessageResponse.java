package com.example.collaboration.message.dto;

import com.example.collaboration.message.ProjectMessage;
import com.example.collaboration.message.ProjectMessageAttachmentType;
import java.time.Instant;

public record ProjectMessageResponse(
        Long id,
        Long projectId,
        Long authorUserId,
        String authorNickname,
        Long recipientUserId,
        String recipientNickname,
        String content,
        ProjectMessageAttachmentType attachmentType,
        String attachmentFileName,
        String attachmentContentType,
        Long attachmentSize,
        String attachmentUrl,
        Instant createdAt
) {
    public static ProjectMessageResponse from(ProjectMessage message, String attachmentUrl) {
        return new ProjectMessageResponse(
                message.getId(),
                message.getProject().getId(),
                message.getAuthor().getId(),
                message.getAuthor().getNickname(),
                message.getRecipient().getId(),
                message.getRecipient().getNickname(),
                message.getContent(),
                message.getAttachmentType(),
                message.getAttachmentFileName(),
                message.getAttachmentContentType(),
                message.getAttachmentSize(),
                attachmentUrl,
                message.getCreatedAt()
        );
    }
}
