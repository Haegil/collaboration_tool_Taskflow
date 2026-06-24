package com.example.collaboration.task.dto;

import com.example.collaboration.task.TaskStatus;
import jakarta.validation.constraints.NotNull;
import java.util.List;
import java.util.Map;

public record TaskReorderRequest(
        @NotNull Map<TaskStatus, List<Long>> columns
) {
}
