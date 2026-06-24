package com.example.collaboration.user;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(name = "user_settings")
public class UserSettings {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(nullable = false, length = 20)
    private String density = "comfortable";

    @Column(nullable = false, length = 10)
    private String language = "ko";

    @Column(name = "notify_invitations", nullable = false)
    private boolean notifyInvitations = true;

    @Column(name = "notify_messages", nullable = false)
    private boolean notifyMessages = true;

    @Column(name = "notify_documents", nullable = false)
    private boolean notifyDocuments = true;

    @Column(name = "notify_cards", nullable = false)
    private boolean notifyCards = true;

    @Column(name = "notify_mentions", nullable = false)
    private boolean notifyMentions = true;

    public UserSettings(User user) {
        this.user = user;
    }

    public void update(
            String density,
            String language,
            boolean notifyInvitations,
            boolean notifyMessages,
            boolean notifyDocuments,
            boolean notifyCards,
            boolean notifyMentions
    ) {
        this.density = density;
        this.language = language;
        this.notifyInvitations = notifyInvitations;
        this.notifyMessages = notifyMessages;
        this.notifyDocuments = notifyDocuments;
        this.notifyCards = notifyCards;
        this.notifyMentions = notifyMentions;
    }
}
