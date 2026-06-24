package com.example.collaboration.github;

import com.example.collaboration.project.Project;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(name = "github_repository_connections")
public class GithubRepositoryConnection {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false, unique = true)
    private Project project;

    @Column(name = "repository_url", nullable = false, length = 500)
    private String repositoryUrl;

    @Column(name = "repository_owner", nullable = false, length = 100)
    private String repositoryOwner;

    @Column(name = "repository_name", nullable = false, length = 100)
    private String repositoryName;

    @Column(name = "default_branch", length = 100)
    private String defaultBranch;

    @Column(name = "selected_branch", length = 100)
    private String selectedBranch;

    @Column(name = "personal_access_token", length = 500)
    private String personalAccessToken;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public GithubRepositoryConnection(
            Project project,
            String repositoryUrl,
            String repositoryOwner,
            String repositoryName,
            String defaultBranch,
            String selectedBranch,
            String personalAccessToken
    ) {
        this.project = project;
        this.repositoryUrl = repositoryUrl;
        this.repositoryOwner = repositoryOwner;
        this.repositoryName = repositoryName;
        this.defaultBranch = defaultBranch;
        this.selectedBranch = selectedBranch;
        this.personalAccessToken = personalAccessToken;
    }

    @PrePersist
    void prePersist() {
        Instant now = Instant.now();
        if (createdAt == null) {
            createdAt = now;
        }
        updatedAt = now;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
    }

    public void update(
            String repositoryUrl,
            String repositoryOwner,
            String repositoryName,
            String defaultBranch,
            String selectedBranch,
            String personalAccessToken,
            boolean updatePersonalAccessToken
    ) {
        this.repositoryUrl = repositoryUrl;
        this.repositoryOwner = repositoryOwner;
        this.repositoryName = repositoryName;
        this.defaultBranch = defaultBranch;
        this.selectedBranch = selectedBranch;
        if (updatePersonalAccessToken) {
            this.personalAccessToken = personalAccessToken.isBlank() ? null : personalAccessToken;
        }
    }
}
