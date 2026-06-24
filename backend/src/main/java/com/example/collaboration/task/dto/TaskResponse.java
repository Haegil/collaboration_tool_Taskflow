package com.example.collaboration.task.dto;

import com.example.collaboration.task.Task;
import com.example.collaboration.task.TaskStatus;
import java.time.Instant;
import java.time.LocalDate;

public record TaskResponse(
        Long id,
        Long projectId,
        String title,
        String description,
        TaskStatus status,
        int position,
        LocalDate startDate,
        LocalDate dueDate,
        LocalDate completedDate,
        Instant createdAt,
        Instant updatedAt
) {
    public static TaskResponse from(Task task) {
        return new TaskResponse(
                task.getId(),
                task.getProject().getId(),
                task.getTitle(),
                task.getDescription(),
                task.getStatus(),
                task.getPosition(),
                task.getStartDate(),
                task.getDueDate(),
                task.getCompletedDate(),
                task.getCreatedAt(),
                task.getUpdatedAt()
        );
    }
}
