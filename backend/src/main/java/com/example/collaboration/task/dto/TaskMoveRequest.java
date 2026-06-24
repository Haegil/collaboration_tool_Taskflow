package com.example.collaboration.task.dto;

import com.example.collaboration.task.TaskStatus;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record TaskMoveRequest(
        @NotNull TaskStatus status,
        @Min(0) int position,
        List<Long> orderedTaskIds
) {
}
