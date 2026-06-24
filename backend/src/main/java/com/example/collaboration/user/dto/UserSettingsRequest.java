package com.example.collaboration.user.dto;

import jakarta.validation.constraints.Size;

public record UserSettingsRequest(
        @Size(max = 20) String density,
        @Size(max = 10) String language,
        Boolean notifyInvitations,
        Boolean notifyMessages,
        Boolean notifyDocuments,
        Boolean notifyCards,
        Boolean notifyMentions
) {
}
