package com.example.collaboration.project.member;

import com.example.collaboration.auth.UserPrincipal;
import com.example.collaboration.common.exception.UnauthorizedException;
import com.example.collaboration.project.member.dto.ProjectInvitationAcceptRequest;
import com.example.collaboration.project.member.dto.ProjectInvitationResponse;
import com.example.collaboration.project.member.dto.ProjectMemberResponse;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/member-invitations")
public class ProjectInvitationController {

    private final ProjectMemberService projectMemberService;

    public ProjectInvitationController(ProjectMemberService projectMemberService) {
        this.projectMemberService = projectMemberService;
    }

    @GetMapping
    public List<ProjectInvitationResponse> findPendingInvitations(@AuthenticationPrincipal UserPrincipal principal) {
        return projectMemberService.findPendingInvitations(requirePrincipal(principal).id());
    }

    @PostMapping("/{memberId}/accept")
    public ProjectMemberResponse acceptInvitation(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long memberId,
            @Valid @RequestBody ProjectInvitationAcceptRequest request
    ) {
        return projectMemberService.acceptInvitation(requirePrincipal(principal).id(), memberId, request);
    }

    @PostMapping("/{memberId}/reject")
    public ResponseEntity<Void> rejectInvitation(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long memberId
    ) {
        projectMemberService.rejectInvitation(requirePrincipal(principal).id(), memberId);
        return ResponseEntity.noContent().build();
    }

    private UserPrincipal requirePrincipal(UserPrincipal principal) {
        if (principal == null) {
            throw new UnauthorizedException("인증이 필요합니다.");
        }
        return principal;
    }
}
