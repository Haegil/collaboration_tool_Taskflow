package com.example.collaboration.github;

import com.example.collaboration.auth.UserPrincipal;
import com.example.collaboration.common.exception.UnauthorizedException;
import com.example.collaboration.github.dto.GithubBranchResponse;
import com.example.collaboration.github.dto.GithubFileContentResponse;
import com.example.collaboration.github.dto.GithubFileNodeResponse;
import com.example.collaboration.github.dto.GithubRepositoryConnectionRequest;
import com.example.collaboration.github.dto.GithubRepositoryConnectionResponse;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/projects/{projectId}/repository")
public class GithubRepositoryController {

    private final GithubRepositoryService githubRepositoryService;

    public GithubRepositoryController(GithubRepositoryService githubRepositoryService) {
        this.githubRepositoryService = githubRepositoryService;
    }

    @GetMapping
    public ResponseEntity<GithubRepositoryConnectionResponse> findConnection(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long projectId
    ) {
        return githubRepositoryService.findConnection(requirePrincipal(principal).id(), projectId)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    @PutMapping
    public GithubRepositoryConnectionResponse saveConnection(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long projectId,
            @Valid @RequestBody GithubRepositoryConnectionRequest request
    ) {
        return githubRepositoryService.saveConnection(requirePrincipal(principal).id(), projectId, request);
    }

    @GetMapping("/branches")
    public List<GithubBranchResponse> findBranches(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long projectId
    ) {
        return githubRepositoryService.findBranches(requirePrincipal(principal).id(), projectId);
    }

    @GetMapping("/tree")
    public List<GithubFileNodeResponse> findTree(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long projectId,
            @RequestParam(required = false) String branch
    ) {
        return githubRepositoryService.findTree(requirePrincipal(principal).id(), projectId, branch);
    }

    @GetMapping("/files")
    public GithubFileContentResponse findFile(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long projectId,
            @RequestParam String path,
            @RequestParam(required = false) String branch
    ) {
        return githubRepositoryService.findFile(requirePrincipal(principal).id(), projectId, path, branch);
    }

    private UserPrincipal requirePrincipal(UserPrincipal principal) {
        if (principal == null) {
            throw new UnauthorizedException("인증이 필요합니다.");
        }
        return principal;
    }
}
