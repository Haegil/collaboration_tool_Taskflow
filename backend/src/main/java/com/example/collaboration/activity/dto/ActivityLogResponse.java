package com.example.collaboration.activity.dto;

import com.example.collaboration.activity.ActivityLog;
import com.example.collaboration.activity.ActivityLogType;
import java.time.Instant;

public record ActivityLogResponse(
        Long id,
        Long projectId,
        Long actorUserId,
        String actorNickname,
        ActivityLogType type,
        String summary,
        Long taskId,
        Long documentId,
        Long messageId,
        Instant createdAt
) {
    public static ActivityLogResponse from(ActivityLog activityLog) {
        return new ActivityLogResponse(
                activityLog.getId(),
                activityLog.getProject().getId(),
                activityLog.getActor().getId(),
                activityLog.getActor().getNickname(),
                activityLog.getType(),
                activityLog.getSummary(),
                activityLog.getTask() == null ? null : activityLog.getTask().getId(),
                activityLog.getDocumentId(),
                activityLog.getMessageId(),
                activityLog.getCreatedAt()
        );
    }
}
