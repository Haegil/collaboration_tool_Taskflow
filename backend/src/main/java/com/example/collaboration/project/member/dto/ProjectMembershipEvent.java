package com.example.collaboration.project.member.dto;

import com.example.collaboration.project.member.ProjectMembershipEventType;
import java.time.Instant;

public record ProjectMembershipEvent(
        ProjectMembershipEventType type,
        Long projectId,
        Long affectedUserId,
        Long memberId,
        ProjectMemberResponse member,
        Instant occurredAt
) {
    public static ProjectMembershipEvent of(
            ProjectMembershipEventType type,
            Long projectId,
            Long affectedUserId,
            Long memberId,
            ProjectMemberResponse member
    ) {
        return new ProjectMembershipEvent(type, projectId, affectedUserId, memberId, member, Instant.now());
    }
}
