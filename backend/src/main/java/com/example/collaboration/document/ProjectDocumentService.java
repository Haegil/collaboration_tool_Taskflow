package com.example.collaboration.document;

import com.example.collaboration.activity.ActivityLogService;
import com.example.collaboration.activity.ActivityLogType;
import com.example.collaboration.common.exception.BadRequestException;
import com.example.collaboration.common.exception.NotFoundException;
import com.example.collaboration.document.dto.ProjectDocumentRequest;
import com.example.collaboration.document.dto.ProjectDocumentResponse;
import com.example.collaboration.project.Project;
import com.example.collaboration.project.member.ProjectAccessService;
import com.example.collaboration.task.Task;
import com.example.collaboration.task.TaskRepository;
import com.example.collaboration.user.User;
import com.example.collaboration.user.UserRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProjectDocumentService {

    private final ActivityLogService activityLogService;
    private final ProjectAccessService projectAccessService;
    private final ProjectDocumentEventPublisher projectDocumentEventPublisher;
    private final ProjectDocumentRepository projectDocumentRepository;
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    public ProjectDocumentService(
            ActivityLogService activityLogService,
            ProjectAccessService projectAccessService,
            ProjectDocumentEventPublisher projectDocumentEventPublisher,
            ProjectDocumentRepository projectDocumentRepository,
            TaskRepository taskRepository,
            UserRepository userRepository
    ) {
        this.activityLogService = activityLogService;
        this.projectAccessService = projectAccessService;
        this.projectDocumentEventPublisher = projectDocumentEventPublisher;
        this.projectDocumentRepository = projectDocumentRepository;
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<ProjectDocumentResponse> findProjectDocuments(Long userId, Long projectId) {
        projectAccessService.requireReadableProject(userId, projectId);
        return projectDocumentRepository.findAllByProjectIdInTreeOrder(projectId)
                .stream()
                .map(ProjectDocumentResponse::from)
                .toList();
    }

    @Transactional
    public ProjectDocumentResponse create(Long userId, Long projectId, ProjectDocumentRequest request) {
        Project project = projectAccessService.requireWritableProject(userId, projectId);
        User author = userRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("사용자를 찾을 수 없습니다."));
        ProjectDocumentType type = resolveType(request.type());
        ProjectDocument parent = resolveParent(projectId, request.parentId());
        Task task = type == ProjectDocumentType.FOLDER ? null : resolveTask(projectId, request.taskId());
        String content = normalizeContent(type, request.content());
        int sortOrder = resolveSortOrder(projectId, parent, request.sortOrder());
        ProjectDocument document = new ProjectDocument(
                project,
                author,
                task,
                parent,
                type,
                normalizeTitle(request.title()),
                content,
                type == ProjectDocumentType.DOCUMENT && Boolean.TRUE.equals(request.pinned()),
                sortOrder
        );
        ProjectDocument savedDocument = projectDocumentRepository.save(document);
        activityLogService.record(
                project,
                userId,
                ActivityLogType.DOCUMENT_CREATED,
                documentTypeLabel(type) + " \"" + savedDocument.getTitle() + "\" 생성",
                task == null ? null : task.getId(),
                savedDocument.getId(),
                null
        );
        ProjectDocumentResponse response = ProjectDocumentResponse.from(savedDocument);
        projectDocumentEventPublisher.publishCreated(response, userId);
        return response;
    }

    @Transactional
    public ProjectDocumentResponse update(Long userId, Long projectId, Long documentId, ProjectDocumentRequest request) {
        projectAccessService.requireWritableProject(userId, projectId);
        ProjectDocument document = findProjectDocument(projectId, documentId);
        ProjectDocumentType type = resolveType(request.type());
        ProjectDocument parent = resolveParent(projectId, request.parentId());
        validateParent(document, parent);
        if (document.getType() == ProjectDocumentType.FOLDER
                && type == ProjectDocumentType.DOCUMENT
                && projectDocumentRepository.existsByParent_Id(documentId)) {
            throw new BadRequestException("하위 항목이 있는 디렉토리는 문서로 변경할 수 없습니다.");
        }
        Task task = type == ProjectDocumentType.FOLDER ? null : resolveTask(projectId, request.taskId());
        String content = normalizeContent(type, request.content());
        document.update(
                task,
                parent,
                type,
                normalizeTitle(request.title()),
                content,
                type == ProjectDocumentType.DOCUMENT && Boolean.TRUE.equals(request.pinned()),
                resolveSortOrder(projectId, parent, request.sortOrder())
        );
        activityLogService.record(
                document.getProject(),
                userId,
                ActivityLogType.DOCUMENT_UPDATED,
                documentTypeLabel(type) + " \"" + document.getTitle() + "\" 수정",
                task == null ? null : task.getId(),
                document.getId(),
                null
        );
        ProjectDocumentResponse response = ProjectDocumentResponse.from(document);
        projectDocumentEventPublisher.publishUpdated(response, userId);
        return response;
    }

    @Transactional
    public void delete(Long userId, Long projectId, Long documentId) {
        projectAccessService.requireWritableProject(userId, projectId);
        ProjectDocument document = findProjectDocument(projectId, documentId);
        String title = document.getTitle();
        ProjectDocumentType type = document.getType();
        Long taskId = document.getTask() == null ? null : document.getTask().getId();
        projectDocumentRepository.delete(document);
        activityLogService.record(
                document.getProject(),
                userId,
                ActivityLogType.DOCUMENT_DELETED,
                documentTypeLabel(type) + " \"" + title + "\" 삭제",
                taskId,
                documentId,
                null
        );
        projectDocumentEventPublisher.publishDeleted(projectId, documentId, userId);
    }

    private ProjectDocument findProjectDocument(Long projectId, Long documentId) {
        ProjectDocument document = projectDocumentRepository.findById(documentId)
                .orElseThrow(() -> new NotFoundException("문서를 찾을 수 없습니다."));
        if (!document.getProject().getId().equals(projectId)) {
            throw new NotFoundException("문서를 찾을 수 없습니다.");
        }
        return document;
    }

    private Task resolveTask(Long projectId, Long taskId) {
        if (taskId == null) {
            return null;
        }
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new NotFoundException("연결할 카드를 찾을 수 없습니다."));
        if (!task.getProject().getId().equals(projectId)) {
            throw new NotFoundException("연결할 카드를 찾을 수 없습니다.");
        }
        return task;
    }

    private ProjectDocument resolveParent(Long projectId, Long parentId) {
        if (parentId == null) {
            return null;
        }
        ProjectDocument parent = findProjectDocument(projectId, parentId);
        if (parent.getType() != ProjectDocumentType.FOLDER) {
            throw new BadRequestException("문서는 상위 디렉토리로 지정할 수 없습니다.");
        }
        return parent;
    }

    private void validateParent(ProjectDocument document, ProjectDocument parent) {
        ProjectDocument current = parent;
        while (current != null) {
            if (current.getId().equals(document.getId())) {
                throw new BadRequestException("자기 자신이나 하위 디렉토리를 상위 디렉토리로 지정할 수 없습니다.");
            }
            current = current.getParent();
        }
    }

    private ProjectDocumentType resolveType(ProjectDocumentType type) {
        return type == null ? ProjectDocumentType.DOCUMENT : type;
    }

    private int resolveSortOrder(Long projectId, ProjectDocument parent, Integer requestedSortOrder) {
        if (requestedSortOrder != null && requestedSortOrder >= 0) {
            return requestedSortOrder;
        }
        if (parent == null) {
            return projectDocumentRepository.countByProjectIdAndParentIsNull(projectId);
        }
        return projectDocumentRepository.countByProjectIdAndParent_Id(projectId, parent.getId());
    }

    private String normalizeTitle(String title) {
        return title.trim();
    }

    private String normalizeContent(ProjectDocumentType type, String content) {
        if (type == ProjectDocumentType.FOLDER) {
            return null;
        }
        if (content == null || content.isBlank()) {
            throw new BadRequestException("문서 내용을 입력해주세요.");
        }
        return content.trim();
    }

    private String documentTypeLabel(ProjectDocumentType type) {
        return type == ProjectDocumentType.FOLDER ? "디렉토리" : "문서";
    }
}
