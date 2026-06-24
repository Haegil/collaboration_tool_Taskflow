package com.example.collaboration.project.link.dto;

import com.example.collaboration.project.link.ProjectLinkType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ProjectLinkRequest(
        @NotNull ProjectLinkType type,
        @NotBlank @Size(max = 100) String title,
        @NotBlank @Size(max = 500) String url,
        @Size(max = 300) String description
) {
}
