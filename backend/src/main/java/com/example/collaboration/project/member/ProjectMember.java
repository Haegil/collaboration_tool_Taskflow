package com.example.collaboration.project.member;

import com.example.collaboration.project.Project;
import com.example.collaboration.user.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.Instant;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(
        name = "project_members",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_project_members_project_user",
                        columnNames = {"project_id", "user_id"}
                )
        }
)
public class ProjectMember {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ProjectMemberRole role;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ProjectMemberStatus status;

    @Column(name = "requested_at", nullable = false, updatable = false)
    private Instant requestedAt;

    @Column(name = "joined_at")
    private Instant joinedAt;

    @Column(name = "invite_password_hash")
    private String invitePasswordHash;

    public ProjectMember(Project project, User user, ProjectMemberRole role, ProjectMemberStatus status) {
        this(project, user, role, status, null);
    }

    public ProjectMember(Project project, User user, ProjectMemberRole role, ProjectMemberStatus status, String invitePasswordHash) {
        this.project = project;
        this.user = user;
        this.role = role;
        this.status = status;
        this.invitePasswordHash = invitePasswordHash;
        if (status == ProjectMemberStatus.APPROVED) {
            this.joinedAt = Instant.now();
        }
    }

    @PrePersist
    void prePersist() {
        if (requestedAt == null) {
            requestedAt = Instant.now();
        }
        if (status == ProjectMemberStatus.APPROVED && joinedAt == null) {
            joinedAt = Instant.now();
        }
    }

    public void approve(ProjectMemberRole role) {
        this.role = role;
        this.status = ProjectMemberStatus.APPROVED;
        this.invitePasswordHash = null;
        this.joinedAt = Instant.now();
    }

    public void reject() {
        this.status = ProjectMemberStatus.REJECTED;
        this.invitePasswordHash = null;
        this.joinedAt = null;
    }

    public void reinvite(ProjectMemberRole role, String invitePasswordHash) {
        this.role = role;
        this.status = ProjectMemberStatus.PENDING;
        this.invitePasswordHash = invitePasswordHash;
        this.joinedAt = null;
    }

    public void changeRole(ProjectMemberRole role) {
        this.role = role;
    }
}
