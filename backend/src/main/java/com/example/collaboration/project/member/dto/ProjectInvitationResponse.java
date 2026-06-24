package com.example.collaboration.project.member.dto;

import com.example.collaboration.project.member.ProjectMember;
import com.example.collaboration.project.member.ProjectMemberRole;
import com.example.collaboration.project.member.ProjectMemberStatus;
import java.time.Instant;

public record ProjectInvitationResponse(
        Long id,
        Long projectId,
        String projectName,
        String projectDescription,
        ProjectMemberRole role,
        ProjectMemberStatus status,
        Instant requestedAt
) {
    public static ProjectInvitationResponse from(ProjectMember member) {
        return new ProjectInvitationResponse(
                member.getId(),
                member.getProject().getId(),
                member.getProject().getName(),
                member.getProject().getDescription(),
                member.getRole(),
                member.getStatus(),
                member.getRequestedAt()
        );
    }
}
