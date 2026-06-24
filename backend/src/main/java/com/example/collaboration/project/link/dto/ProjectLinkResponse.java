package com.example.collaboration.project.link.dto;

import com.example.collaboration.project.link.ProjectLink;
import com.example.collaboration.project.link.ProjectLinkType;
import java.time.Instant;

public record ProjectLinkResponse(
        Long id,
        Long projectId,
        ProjectLinkType type,
        String title,
        String url,
        String description,
        Instant createdAt,
        Instant updatedAt
) {
    public static ProjectLinkResponse from(ProjectLink link) {
        return new ProjectLinkResponse(
                link.getId(),
                link.getProject().getId(),
                link.getType(),
                link.getTitle(),
                link.getUrl(),
                link.getDescription(),
                link.getCreatedAt(),
                link.getUpdatedAt()
        );
    }
}
