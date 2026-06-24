package com.example.collaboration.task.dto;

import com.example.collaboration.task.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record TaskCreateRequest(
        @NotBlank @Size(max = 120) String title,
        @Size(max = 1000) String description,
        TaskStatus status,
        LocalDate startDate,
        LocalDate dueDate,
        LocalDate completedDate
) {
}
