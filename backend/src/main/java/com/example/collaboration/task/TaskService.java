package com.example.collaboration.task;

import com.example.collaboration.activity.ActivityLogService;
import com.example.collaboration.activity.ActivityLogType;
import com.example.collaboration.common.exception.BadRequestException;
import com.example.collaboration.common.exception.NotFoundException;
import com.example.collaboration.project.Project;
import com.example.collaboration.project.member.ProjectAccessService;
import com.example.collaboration.task.dto.TaskCreateRequest;
import com.example.collaboration.task.dto.TaskMoveRequest;
import com.example.collaboration.task.dto.TaskReorderRequest;
import com.example.collaboration.task.dto.TaskResponse;
import com.example.collaboration.task.dto.TaskUpdateRequest;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final ProjectAccessService projectAccessService;
    private final TaskEventPublisher taskEventPublisher;
    private final ActivityLogService activityLogService;

    public TaskService(
            TaskRepository taskRepository,
            ProjectAccessService projectAccessService,
            TaskEventPublisher taskEventPublisher,
            ActivityLogService activityLogService
    ) {
        this.taskRepository = taskRepository;
        this.projectAccessService = projectAccessService;
        this.taskEventPublisher = taskEventPublisher;
        this.activityLogService = activityLogService;
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> findProjectTasks(Long userId, Long projectId) {
        projectAccessService.requireReadableProject(userId, projectId);
        return taskRepository.findAllByProjectIdOrderByStatusAscPositionAsc(projectId)
                .stream()
                .map(TaskResponse::from)
                .toList();
    }

    @Transactional
    public TaskResponse create(Long userId, Long projectId, TaskCreateRequest request) {
        Project project = projectAccessService.requireWritableProject(userId, projectId);
        TaskStatus status = request.status() == null ? TaskStatus.TODO : request.status();
        validateDateRange(request.startDate(), request.dueDate(), request.completedDate());
        int position = taskRepository.countByProjectIdAndStatus(projectId, status);
        LocalDate completedDate = status == TaskStatus.DONE && request.completedDate() == null
                ? LocalDate.now()
                : request.completedDate();

        Task task = new Task(
                project,
                normalizeTitle(request.title()),
                normalizeDescription(request.description()),
                status,
                position,
                request.startDate(),
                request.dueDate(),
                completedDate
        );
        TaskResponse response = TaskResponse.from(taskRepository.save(task));
        activityLogService.record(
                project,
                userId,
                ActivityLogType.TASK_CREATED,
                "카드 \"" + response.title() + "\" 생성",
                response.id(),
                null,
                null
        );
        taskEventPublisher.publishCreated(response, userId);
        return response;
    }

    @Transactional
    public TaskResponse update(Long userId, Long taskId, TaskUpdateRequest request) {
        Task task = findWritableTask(userId, taskId);
        validateDateRange(request.startDate(), request.dueDate(), request.completedDate());
        task.update(
                normalizeTitle(request.title()),
                normalizeDescription(request.description()),
                request.startDate(),
                request.dueDate(),
                request.completedDate()
        );
        TaskResponse response = TaskResponse.from(task);
        activityLogService.record(
                task.getProject(),
                userId,
                ActivityLogType.TASK_UPDATED,
                "카드 \"" + response.title() + "\" 수정",
                response.id(),
                null,
                null
        );
        taskEventPublisher.publishUpdated(response, userId);
        return response;
    }

    @Transactional
    public void delete(Long userId, Long taskId) {
        Task task = findWritableTask(userId, taskId);
        Long projectId = task.getProject().getId();
        Project project = task.getProject();
        String title = task.getTitle();
        taskRepository.delete(task);
        activityLogService.record(
                project,
                userId,
                ActivityLogType.TASK_DELETED,
                "카드 \"" + title + "\" 삭제",
                null,
                null,
                null
        );
        taskEventPublisher.publishDeleted(projectId, taskId, userId);
    }

    @Transactional
    public TaskResponse move(Long userId, Long taskId, TaskMoveRequest request) {
        Task task = findWritableTask(userId, taskId);
        Long projectId = task.getProject().getId();
        task.move(request.status(), request.position());

        if (request.orderedTaskIds() != null && !request.orderedTaskIds().isEmpty()) {
            reorderColumn(projectId, request.status(), request.orderedTaskIds());
        }

        TaskResponse response = TaskResponse.from(task);
        activityLogService.record(
                task.getProject(),
                userId,
                ActivityLogType.TASK_MOVED,
                "카드 \"" + response.title() + "\" 이동",
                response.id(),
                null,
                null
        );
        taskEventPublisher.publishMoved(response, userId);
        return response;
    }

    @Transactional
    public List<TaskResponse> reorderProject(Long userId, Long projectId, TaskReorderRequest request) {
        projectAccessService.requireWritableProject(userId, projectId);
        for (Map.Entry<TaskStatus, List<Long>> entry : request.columns().entrySet()) {
            reorderColumn(projectId, entry.getKey(), entry.getValue());
        }
        List<TaskResponse> responses = findProjectTasks(userId, projectId);
        responses.forEach((response) -> taskEventPublisher.publishMoved(response, userId));
        return responses;
    }

    private Task findWritableTask(Long userId, Long taskId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new NotFoundException("카드를 찾을 수 없습니다."));
        projectAccessService.requireWritableProject(userId, task.getProject().getId());
        return task;
    }

    private void reorderColumn(Long projectId, TaskStatus status, List<Long> orderedTaskIds) {
        validateUniqueIds(orderedTaskIds);

        List<Task> tasks = taskRepository.findAllByProjectIdAndIdIn(projectId, orderedTaskIds);
        if (tasks.size() != orderedTaskIds.size()) {
            throw new NotFoundException("정렬할 카드 목록을 찾을 수 없습니다.");
        }

        Map<Long, Task> taskMap = tasks.stream()
                .collect(java.util.stream.Collectors.toMap(Task::getId, task -> task));

        for (int index = 0; index < orderedTaskIds.size(); index++) {
            Task task = taskMap.get(orderedTaskIds.get(index));
            task.move(status, index);
        }
    }

    private void validateUniqueIds(List<Long> orderedTaskIds) {
        Set<Long> uniqueIds = new HashSet<>(orderedTaskIds);
        if (uniqueIds.size() != orderedTaskIds.size()) {
            throw new com.example.collaboration.common.exception.BadRequestException("중복된 카드 ID가 포함되어 있습니다.");
        }
    }

    private String normalizeTitle(String title) {
        return title.trim();
    }

    private String normalizeDescription(String description) {
        if (description == null || description.isBlank()) {
            return null;
        }
        return description.trim();
    }

    private void validateDateRange(LocalDate startDate, LocalDate dueDate, LocalDate completedDate) {
        if (startDate != null && dueDate != null && startDate.isAfter(dueDate)) {
            throw new BadRequestException("시작일은 마감일보다 늦을 수 없습니다.");
        }
        if (startDate != null && completedDate != null && startDate.isAfter(completedDate)) {
            throw new BadRequestException("시작일은 완료일보다 늦을 수 없습니다.");
        }
    }
}
