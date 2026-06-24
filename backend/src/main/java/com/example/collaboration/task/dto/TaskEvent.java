package com.example.collaboration.task.dto;

import com.example.collaboration.task.TaskEventType;
import java.time.Instant;

public record TaskEvent(
        TaskEventType type,
        Long projectId,
        TaskResponse task,
        Long taskId,
        Long actorUserId,
        Instant occurredAt
) {
    public static TaskEvent of(TaskEventType type, Long projectId, TaskResponse task, Long taskId, Long actorUserId) {
        return new TaskEvent(type, projectId, task, taskId, actorUserId, Instant.now());
    }
}
