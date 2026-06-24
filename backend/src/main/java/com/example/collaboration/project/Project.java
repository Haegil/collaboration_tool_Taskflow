package com.example.collaboration.project;

import com.example.collaboration.user.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.time.Instant;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(name = "projects")
public class Project {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(length = 500)
    private String description;

    @Column(length = 30)
    private String status;

    @Column(length = 500)
    private String goal;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "due_date")
    private LocalDate dueDate;

    @Column(name = "default_invite_role", length = 20)
    private String defaultInviteRole;

    @Column(name = "invite_expiration_hours")
    private Integer inviteExpirationHours;

    @Column(name = "default_task_status", length = 20)
    private String defaultTaskStatus;

    @Column(name = "deadline_warning_days")
    private Integer deadlineWarningDays;

    @Column(name = "auto_complete_on_done")
    private Boolean autoCompleteOnDone = true;

    @Column(name = "notify_card_changes")
    private Boolean notifyCardChanges = true;

    @Column(name = "notify_document_changes")
    private Boolean notifyDocumentChanges = true;

    @Column(name = "notify_messages")
    private Boolean notifyMessages = true;

    @Column(name = "notify_mentions")
    private Boolean notifyMentions = true;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    public Project(String name, String description, User owner) {
        this.name = name;
        this.description = description;
        this.status = "ACTIVE";
        this.defaultInviteRole = "EDITOR";
        this.defaultTaskStatus = "TODO";
        this.deadlineWarningDays = 3;
        this.inviteExpirationHours = 72;
        this.owner = owner;
    }

    @PrePersist
    void prePersist() {
        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }

    public void update(String name, String description) {
        this.name = name;
        this.description = description;
    }

    public void updateSettings(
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
            boolean notifyMentions
    ) {
        this.status = status;
        this.goal = goal;
        this.startDate = startDate;
        this.dueDate = dueDate;
        this.defaultInviteRole = defaultInviteRole;
        this.inviteExpirationHours = inviteExpirationHours;
        this.defaultTaskStatus = defaultTaskStatus;
        this.deadlineWarningDays = deadlineWarningDays;
        this.autoCompleteOnDone = autoCompleteOnDone;
        this.notifyCardChanges = notifyCardChanges;
        this.notifyDocumentChanges = notifyDocumentChanges;
        this.notifyMessages = notifyMessages;
        this.notifyMentions = notifyMentions;
    }
}
