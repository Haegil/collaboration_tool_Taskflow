package com.example.collaboration.project.member.dto;

import com.example.collaboration.project.member.ProjectMember;
import com.example.collaboration.project.member.ProjectMemberRole;
import com.example.collaboration.project.member.ProjectMemberStatus;
import java.time.Instant;

public record ProjectMemberResponse(
        Long id,
        Long projectId,
        Long userId,
        String email,
        String nickname,
        ProjectMemberRole role,
        ProjectMemberStatus status,
        Instant requestedAt,
        Instant joinedAt
) {
    public static ProjectMemberResponse from(ProjectMember member) {
        return new ProjectMemberResponse(
                member.getId(),
                member.getProject().getId(),
                member.getUser().getId(),
                member.getUser().getEmail(),
                member.getUser().getNickname(),
                member.getRole(),
                member.getStatus(),
                member.getRequestedAt(),
                member.getJoinedAt()
        );
    }
}
