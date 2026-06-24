package com.example.collaboration.document;

import com.example.collaboration.auth.UserPrincipal;
import com.example.collaboration.common.exception.UnauthorizedException;
import com.example.collaboration.document.dto.ProjectDocumentRequest;
import com.example.collaboration.document.dto.ProjectDocumentResponse;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/projects/{projectId}/documents")
public class ProjectDocumentController {

    private final ProjectDocumentService projectDocumentService;

    public ProjectDocumentController(ProjectDocumentService projectDocumentService) {
        this.projectDocumentService = projectDocumentService;
    }

    @GetMapping
    public List<ProjectDocumentResponse> findProjectDocuments(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long projectId
    ) {
        return projectDocumentService.findProjectDocuments(requirePrincipal(principal).id(), projectId);
    }

    @PostMapping
    public ResponseEntity<ProjectDocumentResponse> create(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long projectId,
            @Valid @RequestBody ProjectDocumentRequest request
    ) {
        ProjectDocumentResponse response = projectDocumentService.create(requirePrincipal(principal).id(), projectId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{documentId}")
    public ProjectDocumentResponse update(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long projectId,
            @PathVariable Long documentId,
            @Valid @RequestBody ProjectDocumentRequest request
    ) {
        return projectDocumentService.update(requirePrincipal(principal).id(), projectId, documentId, request);
    }

    @DeleteMapping("/{documentId}")
    public ResponseEntity<Void> delete(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long projectId,
            @PathVariable Long documentId
    ) {
        projectDocumentService.delete(requirePrincipal(principal).id(), projectId, documentId);
        return ResponseEntity.noContent().build();
    }

    private UserPrincipal requirePrincipal(UserPrincipal principal) {
        if (principal == null) {
            throw new UnauthorizedException("인증이 필요합니다.");
        }
        return principal;
    }
}
