package com.example.collaboration.task.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record TaskUpdateRequest(
        @NotBlank @Size(max = 120) String title,
        @Size(max = 1000) String description,
        LocalDate startDate,
        LocalDate dueDate,
        LocalDate completedDate
) {
}
