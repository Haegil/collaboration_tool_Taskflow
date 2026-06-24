package com.example.collaboration.user.dto;

import com.example.collaboration.user.UserSettings;

public record UserSettingsResponse(
        String density,
        String language,
        boolean notifyInvitations,
        boolean notifyMessages,
        boolean notifyDocuments,
        boolean notifyCards,
        boolean notifyMentions
) {
    public static UserSettingsResponse from(UserSettings settings) {
        return new UserSettingsResponse(
                settings.getDensity(),
                settings.getLanguage(),
                settings.isNotifyInvitations(),
                settings.isNotifyMessages(),
                settings.isNotifyDocuments(),
                settings.isNotifyCards(),
                settings.isNotifyMentions()
        );
    }
}
