package com.example.collaboration.project;

import com.example.collaboration.activity.ActivityLogRepository;
import com.example.collaboration.common.exception.BadRequestException;
import com.example.collaboration.common.exception.NotFoundException;
import com.example.collaboration.document.ProjectDocumentRepository;
import com.example.collaboration.github.GithubRepositoryConnectionRepository;
import com.example.collaboration.message.ProjectMessageRepository;
import com.example.collaboration.message.ProjectMessageImageStorage;
import com.example.collaboration.project.dto.ProjectRequest;
import com.example.collaboration.project.dto.ProjectResponse;
import com.example.collaboration.project.dto.ProjectSettingsRequest;
import com.example.collaboration.project.link.ProjectLinkRepository;
import com.example.collaboration.project.member.ProjectAccessService;
import com.example.collaboration.project.member.ProjectMember;
import com.example.collaboration.project.member.ProjectMemberRepository;
import com.example.collaboration.project.member.ProjectMemberRole;
import com.example.collaboration.project.member.ProjectMemberStatus;
import com.example.collaboration.project.member.ProjectMembershipEventPublisher;
import com.example.collaboration.project.member.ProjectMembershipEventType;
import com.example.collaboration.task.TaskRepository;
import com.example.collaboration.task.TaskStatus;
import com.example.collaboration.user.User;
import com.example.collaboration.user.UserRepository;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final ActivityLogRepository activityLogRepository;
    private final ProjectDocumentRepository projectDocumentRepository;
    private final ProjectMessageRepository projectMessageRepository;
    private final ProjectMessageImageStorage projectMessageImageStorage;
    private final UserRepository userRepository;
    private final ProjectMemberRepository projectMemberRepository;
    private final ProjectAccessService projectAccessService;
    private final ProjectMembershipEventPublisher projectMembershipEventPublisher;
    private final TaskRepository taskRepository;
    private final GithubRepositoryConnectionRepository githubRepositoryConnectionRepository;
    private final ProjectLinkRepository projectLinkRepository;

    public ProjectService(
            ProjectRepository projectRepository,
            ActivityLogRepository activityLogRepository,
            ProjectDocumentRepository projectDocumentRepository,
            ProjectMessageImageStorage projectMessageImageStorage,
            ProjectMessageRepository projectMessageRepository,
            UserRepository userRepository,
            ProjectMemberRepository projectMemberRepository,
            ProjectAccessService projectAccessService,
            ProjectMembershipEventPublisher projectMembershipEventPublisher,
            TaskRepository taskRepository,
            GithubRepositoryConnectionRepository githubRepositoryConnectionRepository,
            ProjectLinkRepository projectLinkRepository
    ) {
        this.projectRepository = projectRepository;
        this.activityLogRepository = activityLogRepository;
        this.projectDocumentRepository = projectDocumentRepository;
        this.projectMessageImageStorage = projectMessageImageStorage;
        this.projectMessageRepository = projectMessageRepository;
        this.userRepository = userRepository;
        this.projectMemberRepository = projectMemberRepository;
        this.projectAccessService = projectAccessService;
        this.projectMembershipEventPublisher = projectMembershipEventPublisher;
        this.taskRepository = taskRepository;
        this.githubRepositoryConnectionRepository = githubRepositoryConnectionRepository;
        this.projectLinkRepository = projectLinkRepository;
    }

    @Transactional(readOnly = true)
    public List<ProjectResponse> findMyProjects(Long userId) {
        Map<Long, ProjectResponse> projectsById = new LinkedHashMap<>();
        projectRepository.findAllByOwnerIdOrderByCreatedAtDesc(userId)
                .forEach(project -> projectsById.put(project.getId(), ProjectResponse.from(project, ProjectMemberRole.OWNER)));
        projectMemberRepository.findAllByUserIdAndStatusOrderByRequestedAtDesc(userId, ProjectMemberStatus.APPROVED)
                .forEach(member -> projectsById.putIfAbsent(
                        member.getProject().getId(),
                        ProjectResponse.from(member.getProject(), member.getRole())
                ));

        return List.copyOf(projectsById.values());
    }

    @Transactional
    public ProjectResponse create(Long ownerId, ProjectRequest request) {
        User owner = userRepository.findById(ownerId)
                .orElseThrow(() -> new NotFoundException("사용자를 찾을 수 없습니다."));

        Project project = new Project(normalizeName(request.name()), normalizeDescription(request.description()), owner);
        Project savedProject = projectRepository.save(project);
        projectMemberRepository.save(new ProjectMember(
                savedProject,
                owner,
                ProjectMemberRole.OWNER,
                ProjectMemberStatus.APPROVED
        ));
        return ProjectResponse.from(savedProject, ProjectMemberRole.OWNER);
    }

    @Transactional
    public ProjectResponse update(Long userId, Long projectId, ProjectRequest request) {
        Project project = projectAccessService.requireOwnerProject(userId, projectId);
        project.update(normalizeName(request.name()), normalizeDescription(request.description()));
        return ProjectResponse.from(project, ProjectMemberRole.OWNER);
    }

    @Transactional
    public ProjectResponse updateSettings(Long userId, Long projectId, ProjectSettingsRequest request) {
        Project project = projectAccessService.requireOwnerProject(userId, projectId);
        project.updateSettings(
                normalizeOptional(request.status(), "ACTIVE"),
                normalizeOptional(request.goal(), null),
                request.startDate(),
                request.dueDate(),
                normalizeRole(request.defaultInviteRole()),
                request.inviteExpirationHours() == null ? 72 : request.inviteExpirationHours(),
                normalizeTaskStatus(request.defaultTaskStatus()),
                request.deadlineWarningDays() == null ? 3 : request.deadlineWarningDays(),
                request.autoCompleteOnDone() == null || request.autoCompleteOnDone(),
                request.notifyCardChanges() == null || request.notifyCardChanges(),
                request.notifyDocumentChanges() == null || request.notifyDocumentChanges(),
                request.notifyMessages() == null || request.notifyMessages(),
                request.notifyMentions() == null || request.notifyMentions()
        );
        return ProjectResponse.from(project, ProjectMemberRole.OWNER);
    }

    @Transactional
    public void delete(Long userId, Long projectId) {
        Project project = projectAccessService.requireOwnerProject(userId, projectId);
        Set<Long> recipientUserIds = projectMemberRepository
                .findAllByProjectIdAndStatusOrderByRequestedAtAsc(projectId, ProjectMemberStatus.APPROVED)
                .stream()
                .map(member -> member.getUser().getId())
                .collect(Collectors.toSet());
        recipientUserIds.add(userId);
        List<String> attachmentObjectKeys = projectMessageRepository.findAttachmentObjectKeysByProjectId(projectId);
        activityLogRepository.deleteAllByProjectId(projectId);
        projectMessageRepository.deleteAllByProjectId(projectId);
        projectDocumentRepository.deleteAllByProjectId(projectId);
        githubRepositoryConnectionRepository.deleteAllByProjectId(projectId);
        projectLinkRepository.deleteAllByProjectId(projectId);
        taskRepository.deleteAllByProjectId(projectId);
        projectMemberRepository.deleteAllByProjectId(projectId);
        projectRepository.delete(project);
        projectMessageImageStorage.deleteAllAfterCommit(attachmentObjectKeys);
        projectMembershipEventPublisher.publish(
                ProjectMembershipEventType.PROJECT_DELETED,
                projectId,
                null,
                null,
                null,
                recipientUserIds
        );
    }

    private String normalizeName(String name) {
        return name.trim();
    }

    private String normalizeDescription(String description) {
        if (description == null || description.isBlank()) {
            return null;
        }
        return description.trim();
    }

    private String normalizeOptional(String value, String defaultValue) {
        if (value == null || value.isBlank()) {
            return defaultValue;
        }
        return value.trim();
    }

    private String normalizeRole(String value) {
        String role = normalizeOptional(value, ProjectMemberRole.EDITOR.name()).toUpperCase();
        if (role.equals(ProjectMemberRole.OWNER.name())) {
            throw new BadRequestException("기본 초대 권한은 EDITOR 또는 VIEWER만 선택할 수 있습니다.");
        }
        try {
            ProjectMemberRole.valueOf(role);
            return role;
        } catch (IllegalArgumentException exception) {
            throw new BadRequestException("기본 초대 권한을 확인해주세요.");
        }
    }

    private String normalizeTaskStatus(String value) {
        String status = normalizeOptional(value, TaskStatus.TODO.name()).toUpperCase();
        try {
            TaskStatus.valueOf(status);
            return status;
        } catch (IllegalArgumentException exception) {
            throw new BadRequestException("기본 카드 상태를 확인해주세요.");
        }
    }
}
