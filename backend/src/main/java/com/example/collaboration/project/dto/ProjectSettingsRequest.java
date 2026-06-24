package com.example.collaboration.project.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record ProjectSettingsRequest(
        @Size(max = 30) String status,
        @Size(max = 500) String goal,
        LocalDate startDate,
        LocalDate dueDate,
        String defaultInviteRole,
        @Min(1) @Max(720) Integer inviteExpirationHours,
        String defaultTaskStatus,
        @Min(0) @Max(365) Integer deadlineWarningDays,
        Boolean autoCompleteOnDone,
        Boolean notifyCardChanges,
        Boolean notifyDocumentChanges,
        Boolean notifyMessages,
        Boolean notifyMentions
) {
}
