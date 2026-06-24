package com.example.collaboration.project.member;

import com.example.collaboration.auth.UserPrincipal;
import com.example.collaboration.common.exception.UnauthorizedException;
import com.example.collaboration.project.member.dto.ProjectMemberInviteRequest;
import com.example.collaboration.project.member.dto.ProjectMemberResponse;
import com.example.collaboration.project.member.dto.ProjectMemberRoleRequest;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/projects/{projectId}/members")
public class ProjectMemberController {

    private final ProjectMemberService projectMemberService;

    public ProjectMemberController(ProjectMemberService projectMemberService) {
        this.projectMemberService = projectMemberService;
    }

    @GetMapping
    public List<ProjectMemberResponse> findMembers(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long projectId
    ) {
        return projectMemberService.findMembers(requirePrincipal(principal).id(), projectId);
    }

    @PostMapping
    public ResponseEntity<ProjectMemberResponse> inviteMember(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long projectId,
            @Valid @RequestBody ProjectMemberInviteRequest request
    ) {
        ProjectMemberResponse response = projectMemberService.inviteMember(requirePrincipal(principal).id(), projectId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PatchMapping("/{memberId}/role")
    public ProjectMemberResponse changeRole(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long projectId,
            @PathVariable Long memberId,
            @Valid @RequestBody ProjectMemberRoleRequest request
    ) {
        return projectMemberService.changeRole(requirePrincipal(principal).id(), projectId, memberId, request);
    }

    @DeleteMapping("/{memberId}")
    public ResponseEntity<Void> removeMember(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long projectId,
            @PathVariable Long memberId
    ) {
        projectMemberService.removeMember(requirePrincipal(principal).id(), projectId, memberId);
        return ResponseEntity.noContent().build();
    }

    private UserPrincipal requirePrincipal(UserPrincipal principal) {
        if (principal == null) {
            throw new UnauthorizedException("인증이 필요합니다.");
        }
        return principal;
    }
}
