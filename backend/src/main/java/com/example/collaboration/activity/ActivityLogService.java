package com.example.collaboration.activity;

import com.example.collaboration.activity.dto.ActivityLogResponse;
import com.example.collaboration.project.Project;
import com.example.collaboration.project.member.ProjectAccessService;
import com.example.collaboration.task.Task;
import com.example.collaboration.task.TaskRepository;
import com.example.collaboration.user.User;
import com.example.collaboration.user.UserRepository;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ActivityLogService {

    private static final Set<ActivityLogType> VISIBLE_ACTIVITY_TYPES = Set.of(
            ActivityLogType.TASK_CREATED,
            ActivityLogType.TASK_UPDATED,
            ActivityLogType.DOCUMENT_CREATED,
            ActivityLogType.DOCUMENT_UPDATED
    );

    private final ActivityLogRepository activityLogRepository;
    private final ProjectAccessService projectAccessService;
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    public ActivityLogService(
            ActivityLogRepository activityLogRepository,
            ProjectAccessService projectAccessService,
            TaskRepository taskRepository,
            UserRepository userRepository
    ) {
        this.activityLogRepository = activityLogRepository;
        this.projectAccessService = projectAccessService;
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<ActivityLogResponse> findProjectActivities(Long userId, Long projectId) {
        projectAccessService.requireReadableProject(userId, projectId);
        return activityLogRepository.findTop50ByProjectIdAndTypeInOrderByCreatedAtDesc(
                        projectId,
                        VISIBLE_ACTIVITY_TYPES
                )
                .stream()
                .map(ActivityLogResponse::from)
                .toList();
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void record(
            Project project,
            Long actorUserId,
            ActivityLogType type,
            String summary,
            Long taskId,
            Long documentId,
            Long messageId
    ) {
        User actor = userRepository.getReferenceById(actorUserId);
        Task task = taskId == null ? null : taskRepository.getReferenceById(taskId);
        activityLogRepository.save(new ActivityLog(
                project,
                actor,
                type,
                summary,
                task,
                documentId,
                messageId
        ));
    }
}
