package com.example.collaboration.message;

import com.example.collaboration.auth.UserPrincipal;
import com.example.collaboration.common.exception.UnauthorizedException;
import com.example.collaboration.message.dto.ProjectMessageAttachmentUrlResponse;
import com.example.collaboration.message.dto.ProjectMessageImageRequest;
import com.example.collaboration.message.dto.ProjectMessageImageUploadRequest;
import com.example.collaboration.message.dto.ProjectMessageImageUploadResponse;
import com.example.collaboration.message.dto.ProjectMessageRequest;
import com.example.collaboration.message.dto.ProjectMessageResponse;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/projects/{projectId}/messages")
public class ProjectMessageController {

    private final ProjectMessageService projectMessageService;

    public ProjectMessageController(ProjectMessageService projectMessageService) {
        this.projectMessageService = projectMessageService;
    }

    @GetMapping("/{memberUserId}")
    public List<ProjectMessageResponse> findConversation(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long projectId,
            @PathVariable Long memberUserId
    ) {
        return projectMessageService.findConversation(requirePrincipal(principal).id(), projectId, memberUserId);
    }

    @PostMapping
    public ResponseEntity<ProjectMessageResponse> create(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long projectId,
            @Valid @RequestBody ProjectMessageRequest request
    ) {
        ProjectMessageResponse response = projectMessageService.create(requirePrincipal(principal).id(), projectId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/image-upload-url")
    public ProjectMessageImageUploadResponse createImageUploadUrl(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long projectId,
            @Valid @RequestBody ProjectMessageImageUploadRequest request
    ) {
        return projectMessageService.createImageUploadUrl(requirePrincipal(principal).id(), projectId, request);
    }

    @PostMapping("/images")
    public ResponseEntity<ProjectMessageResponse> createImage(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long projectId,
            @Valid @RequestBody ProjectMessageImageRequest request
    ) {
        ProjectMessageResponse response = projectMessageService.createImage(
                requirePrincipal(principal).id(),
                projectId,
                request
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/{messageId}/attachment-url")
    public ProjectMessageAttachmentUrlResponse createAttachmentDownloadUrl(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long projectId,
            @PathVariable Long messageId
    ) {
        return projectMessageService.createAttachmentDownloadUrl(
                requirePrincipal(principal).id(),
                projectId,
                messageId
        );
    }

    @DeleteMapping("/{messageId}")
    public ResponseEntity<Void> delete(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long projectId,
            @PathVariable Long messageId
    ) {
        projectMessageService.delete(requirePrincipal(principal).id(), projectId, messageId);
        return ResponseEntity.noContent().build();
    }

    private UserPrincipal requirePrincipal(UserPrincipal principal) {
        if (principal == null) {
            throw new UnauthorizedException("인증이 필요합니다.");
        }
        return principal;
    }
}
