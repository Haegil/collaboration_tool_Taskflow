package com.example.collaboration.github.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record GithubRepositoryConnectionRequest(
        @NotBlank(message = "GitHub 저장소 URL을 입력해주세요.")
        @Size(max = 500, message = "GitHub 저장소 URL은 500자 이하여야 합니다.")
        String repositoryUrl,

        @Size(max = 100, message = "브랜치 이름은 100자 이하여야 합니다.")
        String selectedBranch,

        @Size(max = 500, message = "Personal access token은 500자 이하여야 합니다.")
        String personalAccessToken
) {
}
