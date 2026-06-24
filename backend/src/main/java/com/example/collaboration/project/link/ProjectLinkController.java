package com.example.collaboration.project.link;

import com.example.collaboration.auth.UserPrincipal;
import com.example.collaboration.common.exception.UnauthorizedException;
import com.example.collaboration.project.link.dto.ProjectLinkRequest;
import com.example.collaboration.project.link.dto.ProjectLinkResponse;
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
@RequestMapping("/api/projects/{projectId}/links")
public class ProjectLinkController {

    private final ProjectLinkService projectLinkService;

    public ProjectLinkController(ProjectLinkService projectLinkService) {
        this.projectLinkService = projectLinkService;
    }

    @GetMapping
    public List<ProjectLinkResponse> findLinks(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long projectId
    ) {
        return projectLinkService.findLinks(requirePrincipal(principal).id(), projectId);
    }

    @PostMapping
    public ResponseEntity<ProjectLinkResponse> create(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long projectId,
            @Valid @RequestBody ProjectLinkRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(projectLinkService.create(requirePrincipal(principal).id(), projectId, request));
    }

    @PutMapping("/{linkId}")
    public ProjectLinkResponse update(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long projectId,
            @PathVariable Long linkId,
            @Valid @RequestBody ProjectLinkRequest request
    ) {
        return projectLinkService.update(requirePrincipal(principal).id(), projectId, linkId, request);
    }

    @DeleteMapping("/{linkId}")
    public ResponseEntity<Void> delete(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long projectId,
            @PathVariable Long linkId
    ) {
        projectLinkService.delete(requirePrincipal(principal).id(), projectId, linkId);
        return ResponseEntity.noContent().build();
    }

    private UserPrincipal requirePrincipal(UserPrincipal principal) {
        if (principal == null) {
            throw new UnauthorizedException("인증이 필요합니다.");
        }
        return principal;
    }
}
