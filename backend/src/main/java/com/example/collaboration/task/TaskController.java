package com.example.collaboration.task;

import com.example.collaboration.auth.UserPrincipal;
import com.example.collaboration.common.exception.UnauthorizedException;
import com.example.collaboration.task.dto.TaskCreateRequest;
import com.example.collaboration.task.dto.TaskMoveRequest;
import com.example.collaboration.task.dto.TaskReorderRequest;
import com.example.collaboration.task.dto.TaskResponse;
import com.example.collaboration.task.dto.TaskUpdateRequest;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping("/projects/{projectId}/tasks")
    public List<TaskResponse> findProjectTasks(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long projectId
    ) {
        return taskService.findProjectTasks(requirePrincipal(principal).id(), projectId);
    }

    @PostMapping("/projects/{projectId}/tasks")
    public ResponseEntity<TaskResponse> create(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long projectId,
            @Valid @RequestBody TaskCreateRequest request
    ) {
        TaskResponse response = taskService.create(requirePrincipal(principal).id(), projectId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/tasks/{id}")
    public TaskResponse update(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody TaskUpdateRequest request
    ) {
        return taskService.update(requirePrincipal(principal).id(), id, request);
    }

    @DeleteMapping("/tasks/{id}")
    public ResponseEntity<Void> delete(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        taskService.delete(requirePrincipal(principal).id(), id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/tasks/{id}/status")
    public TaskResponse move(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody TaskMoveRequest request
    ) {
        return taskService.move(requirePrincipal(principal).id(), id, request);
    }

    @PatchMapping("/projects/{projectId}/tasks/reorder")
    public List<TaskResponse> reorderProject(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long projectId,
            @Valid @RequestBody TaskReorderRequest request
    ) {
        return taskService.reorderProject(requirePrincipal(principal).id(), projectId, request);
    }

    private UserPrincipal requirePrincipal(UserPrincipal principal) {
        if (principal == null) {
            throw new UnauthorizedException("인증이 필요합니다.");
        }
        return principal;
    }
}
