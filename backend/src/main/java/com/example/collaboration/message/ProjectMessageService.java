package com.example.collaboration.message;

import com.example.collaboration.common.exception.BadRequestException;
import com.example.collaboration.common.exception.ConflictException;
import com.example.collaboration.common.exception.NotFoundException;
import com.example.collaboration.message.dto.ProjectMessageAttachmentUrlResponse;
import com.example.collaboration.message.dto.ProjectMessageImageRequest;
import com.example.collaboration.message.dto.ProjectMessageImageUploadRequest;
import com.example.collaboration.message.dto.ProjectMessageImageUploadResponse;
import com.example.collaboration.message.dto.ProjectMessageRequest;
import com.example.collaboration.message.dto.ProjectMessageResponse;
import com.example.collaboration.project.Project;
import com.example.collaboration.project.member.ProjectAccessService;
import com.example.collaboration.user.User;
import com.example.collaboration.user.UserRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProjectMessageService {

    private final ProjectAccessService projectAccessService;
    private final ProjectMessageEventPublisher projectMessageEventPublisher;
    private final ProjectMessageImageStorage projectMessageImageStorage;
    private final ProjectMessageRepository projectMessageRepository;
    private final UserImageUploadUsageRepository userImageUploadUsageRepository;
    private final UserRepository userRepository;

    public ProjectMessageService(
            ProjectAccessService projectAccessService,
            ProjectMessageEventPublisher projectMessageEventPublisher,
            ProjectMessageImageStorage projectMessageImageStorage,
            ProjectMessageRepository projectMessageRepository,
            UserImageUploadUsageRepository userImageUploadUsageRepository,
            UserRepository userRepository
    ) {
        this.projectAccessService = projectAccessService;
        this.projectMessageEventPublisher = projectMessageEventPublisher;
        this.projectMessageImageStorage = projectMessageImageStorage;
        this.projectMessageRepository = projectMessageRepository;
        this.userImageUploadUsageRepository = userImageUploadUsageRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<ProjectMessageResponse> findConversation(Long userId, Long projectId, Long memberUserId) {
        projectAccessService.requireReadableProject(userId, projectId);
        requireConversationMember(projectId, userId, memberUserId);
        return projectMessageRepository.findConversation(projectId, userId, memberUserId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public ProjectMessageResponse create(Long userId, Long projectId, ProjectMessageRequest request) {
        Project project = projectAccessService.requireReadableProject(userId, projectId);
        User author = userRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("사용자를 찾을 수 없습니다."));
        User recipient = requireConversationMember(projectId, userId, request.recipientUserId());
        ProjectMessage message = projectMessageRepository.save(new ProjectMessage(
                project,
                author,
                recipient,
                request.content().trim()
        ));
        ProjectMessageResponse response = toResponse(message);
        projectMessageEventPublisher.publishCreated(response, userId);
        return response;
    }

    @Transactional(readOnly = true)
    public ProjectMessageImageUploadResponse createImageUploadUrl(
            Long userId,
            Long projectId,
            ProjectMessageImageUploadRequest request
    ) {
        projectAccessService.requireReadableProject(userId, projectId);
        requireConversationMember(projectId, userId, request.recipientUserId());
        requireImageUploadAvailable(userId);
        return projectMessageImageStorage.createUploadUrl(projectId, userId, request);
    }

    @Transactional
    public ProjectMessageResponse createImage(
            Long userId,
            Long projectId,
            ProjectMessageImageRequest request
    ) {
        Project project = projectAccessService.requireReadableProject(userId, projectId);
        User author = userRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("사용자를 찾을 수 없습니다."));
        User recipient = requireConversationMember(projectId, userId, request.recipientUserId());
        requireImageUploadAvailable(projectId, userId, request.objectKey());
        projectMessageImageStorage.validateUploadedImage(
                projectId,
                userId,
                request.objectKey(),
                request.contentType(),
                request.size()
        );
        userImageUploadUsageRepository.save(new UserImageUploadUsage(author, request.objectKey()));
        ProjectMessage message = projectMessageRepository.save(new ProjectMessage(
                project,
                author,
                recipient,
                null,
                ProjectMessageAttachmentType.IMAGE,
                request.objectKey(),
                request.fileName().trim(),
                request.contentType().trim().toLowerCase(),
                request.size()
        ));
        ProjectMessageResponse response = toResponse(message);
        projectMessageEventPublisher.publishCreated(response, userId);
        return response;
    }

    @Transactional(readOnly = true)
    public ProjectMessageAttachmentUrlResponse createAttachmentDownloadUrl(
            Long userId,
            Long projectId,
            Long messageId
    ) {
        projectAccessService.requireReadableProject(userId, projectId);
        ProjectMessage message = findMessage(projectId, messageId);
        if (!message.getAuthor().getId().equals(userId) && !message.getRecipient().getId().equals(userId)) {
            throw new NotFoundException("메시지를 찾을 수 없습니다.");
        }
        if (message.getAttachmentObjectKey() == null) {
            throw new BadRequestException("첨부 이미지가 없는 메시지입니다.");
        }
        return projectMessageImageStorage.createDownloadUrl(
                message.getAttachmentObjectKey(),
                message.getAttachmentFileName(),
                true
        );
    }

    @Transactional
    public void delete(Long userId, Long projectId, Long messageId) {
        projectAccessService.requireReadableProject(userId, projectId);
        ProjectMessage message = findMessage(projectId, messageId);
        if (!message.getAuthor().getId().equals(userId)) {
            throw new NotFoundException("메시지를 찾을 수 없습니다.");
        }
        Long recipientUserId = message.getRecipient().getId();
        String attachmentObjectKey = message.getAttachmentObjectKey();
        projectMessageRepository.delete(message);
        projectMessageImageStorage.deleteAfterCommit(attachmentObjectKey);
        projectMessageEventPublisher.publishDeleted(projectId, messageId, userId, recipientUserId);
    }

    private ProjectMessage findMessage(Long projectId, Long messageId) {
        ProjectMessage message = projectMessageRepository.findById(messageId)
                .orElseThrow(() -> new NotFoundException("메시지를 찾을 수 없습니다."));
        if (!message.getProject().getId().equals(projectId)) {
            throw new NotFoundException("메시지를 찾을 수 없습니다.");
        }
        return message;
    }

    private ProjectMessageResponse toResponse(ProjectMessage message) {
        String attachmentUrl = message.getAttachmentObjectKey() == null
                ? null
                : projectMessageImageStorage.createInlineUrl(
                        message.getAttachmentObjectKey(),
                        message.getAttachmentFileName()
                );
        return ProjectMessageResponse.from(message, attachmentUrl);
    }

    private User requireConversationMember(Long projectId, Long currentUserId, Long memberUserId) {
        if (memberUserId == null || memberUserId.equals(currentUserId)) {
            throw new NotFoundException("대화 상대를 찾을 수 없습니다.");
        }
        if (!projectAccessService.canReadProject(memberUserId, projectId)) {
            throw new NotFoundException("대화 상대를 찾을 수 없습니다.");
        }
        return userRepository.findById(memberUserId)
                .orElseThrow(() -> new NotFoundException("대화 상대를 찾을 수 없습니다."));
    }

    private void requireImageUploadAvailable(Long userId) {
        if (userImageUploadUsageRepository.existsByUser_Id(userId)) {
            throw new ConflictException("포트폴리오 시연 정책에 따라 이미지 업로드는 계정당 1회만 가능합니다.");
        }
    }

    private void requireImageUploadAvailable(Long projectId, Long userId, String objectKeyToDeleteOnConflict) {
        if (userImageUploadUsageRepository.existsByUser_Id(userId)) {
            projectMessageImageStorage.deleteUploadedObjectQuietly(projectId, userId, objectKeyToDeleteOnConflict);
            throw new ConflictException("포트폴리오 시연 정책에 따라 이미지 업로드는 계정당 1회만 가능합니다.");
        }
    }
}
