package com.example.collaboration.github.dto;

public record GithubFileContentResponse(
        String name,
        String path,
        String extension,
        String content,
        String htmlUrl,
        String branch
) {
}
