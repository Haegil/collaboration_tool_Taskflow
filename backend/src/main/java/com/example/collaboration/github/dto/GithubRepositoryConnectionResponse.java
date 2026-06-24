package com.example.collaboration.github.dto;

import com.example.collaboration.github.GithubRepositoryConnection;
import java.time.Instant;

public record GithubRepositoryConnectionResponse(
        Long id,
        Long projectId,
        String repositoryUrl,
        String repositoryOwner,
        String repositoryName,
        String defaultBranch,
        String selectedBranch,
        boolean tokenConfigured,
        Instant updatedAt
) {

    public static GithubRepositoryConnectionResponse from(GithubRepositoryConnection connection) {
        return new GithubRepositoryConnectionResponse(
                connection.getId(),
                connection.getProject().getId(),
                connection.getRepositoryUrl(),
                connection.getRepositoryOwner(),
                connection.getRepositoryName(),
                connection.getDefaultBranch(),
                connection.getSelectedBranch(),
                connection.getPersonalAccessToken() != null && !connection.getPersonalAccessToken().isBlank(),
                connection.getUpdatedAt()
        );
    }
}
