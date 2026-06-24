package com.example.collaboration.project.member.dto;

import com.example.collaboration.project.member.ProjectInvitationEventType;
import java.time.Instant;

public record ProjectInvitationEvent(
        ProjectInvitationEventType type,
        Long userId,
        ProjectInvitationResponse invitation,
        Long memberId,
        Instant occurredAt
) {
    public static ProjectInvitationEvent of(
            ProjectInvitationEventType type,
            Long userId,
            ProjectInvitationResponse invitation,
            Long memberId
    ) {
        return new ProjectInvitationEvent(type, userId, invitation, memberId, Instant.now());
    }
}
