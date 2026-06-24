package com.example.collaboration.project.dto;

import com.example.collaboration.project.Project;
import com.example.collaboration.project.member.ProjectMemberRole;
import java.time.Instant;
import java.time.LocalDate;

public record ProjectResponse(
        Long id,
        String name,
        String description,
        String status,
        String goal,
        LocalDate startDate,
        LocalDate dueDate,
        String defaultInviteRole,
        Integer inviteExpirationHours,
        String defaultTaskStatus,
        Integer deadlineWarningDays,
        boolean autoCompleteOnDone,
        boolean notifyCardChanges,
        boolean notifyDocumentChanges,
        boolean notifyMessages,
        boolean notifyMentions,
        Long ownerId,
        ProjectMemberRole currentUserRole,
        Instant createdAt
) {
    public static ProjectResponse from(Project project) {
        return from(project, ProjectMemberRole.OWNER);
    }

    public static ProjectResponse from(Project project, ProjectMemberRole currentUserRole) {
        return new ProjectResponse(
                project.getId(),
                project.getName(),
                project.getDescription(),
                project.getStatus(),
                project.getGoal(),
                project.getStartDate(),
                project.getDueDate(),
                project.getDefaultInviteRole(),
                project.getInviteExpirationHours(),
                project.getDefaultTaskStatus(),
                project.getDeadlineWarningDays(),
                defaultTrue(project.getAutoCompleteOnDone()),
                defaultTrue(project.getNotifyCardChanges()),
                defaultTrue(project.getNotifyDocumentChanges()),
                defaultTrue(project.getNotifyMessages()),
                defaultTrue(project.getNotifyMentions()),
                project.getOwner().getId(),
                currentUserRole,
                project.getCreatedAt()
        );
    }

    private static boolean defaultTrue(Boolean value) {
        return value == null || value;
    }
}
